import {
  WABAClient,
  WABAErrorAPI,
  Webhook,
  WebhookMessage,
  WebhookContact,
  WebhookMetadata,
} from 'whatsapp-business';
import { Injectable } from '@nestjs/common';
import { ValidateEnvs } from 'src/shared/general';
import { MutateMessageService } from 'src/modules/messages/mutate/mutate.service';
import {
  MessageProvider,
  MessageStatus,
} from 'src/modules/messages/messages.enum';
import * as fs from 'fs/promises';
import * as path from 'path';
import { MutateUserService } from 'src/modules/user/mutate/mutate.service';
import { Types } from 'mongoose';

@Injectable()
export class WhatsAppWebhookService {
  client: WABAClient;

  constructor(
    private mutateMessageService: MutateMessageService,
    private mutateUserService: MutateUserService,
  ) {
    const envVars = {
      apiToken: 'META_TOKEN',
      accountId: 'META_ACCOUNT_ID',
      phoneId: 'META_BUSINESS_PHONE_ID',
    };

    const config = ValidateEnvs(envVars);

    this.client = new WABAClient(config as any);
  }

  async onModuleInit() {
    try {
      const res = await this.client.getBusinessPhoneNumbers();

      // const helloWorld = await this.client.sendMessage({
      //   to: process.env.META_TEST_NUMBER!,
      //   type: 'text',
      //   text: {
      //     body: 'Hello, this is a test message from WhatsApp Business API!',
      //   },
      // });

      console.log(res);
    } catch (err) {
      const error: WABAErrorAPI = err;
      console.error(error.message);
    }
  }

  async execute(payload: Webhook) {
    try {
      console.log({ payload: JSON.stringify(payload) });
      const entry = payload.entry[0];
      const changes = entry.changes[0];
      const value = changes.value;

      if (value.messages) {
        for (const message of value.messages) {
          await this.handleMessage(message, value.contacts[0], value.metadata);
        }
      }
    } catch (error) {
      console.error('Error processing webhook:', error);
    }

    return payload;
  }

  private async handleMessage(
    message: WebhookMessage,
    contact: WebhookContact,
    metadata: WebhookMetadata,
  ) {
    const getUser = await this.mutateUserService.findOrCreateByPhone(
      message.from,
      contact.profile.name,
    );

    const user = new Types.ObjectId(getUser?._id?.toString());

    if (message.type === 'text' && message.text) {
      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: message.text.body,
          timestamp: message.timestamp,
        },
        contact: {
          name: contact.profile.name,
          wa_id: contact.wa_id,
        },
        metadata: {
          phone_number_id: metadata.phone_number_id,
          display_phone_number: metadata.display_phone_number,
        },
      });

      await this.client.markMessageAsRead(message.id);

      await this.client.sendMessage({
        type: 'text',
        to: message.from,
        text: { body: 'Ok!' },
        context: {
          message_id: message.id,
        },
      });
    }

    if (message.type === 'image' && message.image) {
      const localPath = await this.downloadMedia(message.image.id, message.id);

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: localPath,
          timestamp: message.timestamp,
        },
        contact: {
          name: contact.profile.name,
          wa_id: contact.wa_id,
        },
        metadata: {
          phone_number_id: metadata.phone_number_id,
          display_phone_number: metadata.display_phone_number,
        },
      });

      await this.client.markMessageAsRead(message.id);
    }
  }

  private async downloadMedia(
    mediaId: string,
    messageId: string,
  ): Promise<string> {
    try {
      const uploadDir = path.join(process.cwd(), 'uploads', 'whatsapp');
      await fs.mkdir(uploadDir, { recursive: true });

      const mediaData = await this.client.getMedia(mediaId);

      const response = await fetch(mediaData.url, {
        headers: {
          Authorization: `Bearer ${process.env.META_TOKEN}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to download media: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();

      const ext = mediaData.mime_type.split('/')[1] || 'jpg';
      const filename = `${messageId}.${ext}`;
      const filePath = path.join(uploadDir, filename);

      await fs.writeFile(filePath, Buffer.from(buffer));

      console.log(`Media saved: ${filePath}`);
      return `/uploads/whatsapp/${filename}`;
    } catch (error) {
      console.error('Error downloading media:', error);
      throw error;
    }
  }
}
