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
import { MutateUserService } from 'src/modules/user/mutate/mutate.service';
import { Types } from 'mongoose';
import { GoogleCloudStorageService } from 'src/shared/google/cloud/google-cloud-storage.service';
import { GoogleSpeechService } from 'src/shared/google/speech/google-speech.service';
import { GoogleTextToSpeechService } from 'src/shared/google/text-to-speech/google-text-to-speech.service';
import { IGoogleStorageBucket } from 'src/shared/google/cloud/google-cloud-storage.interface';
import { Readable } from 'stream';
import { GoogleVertexAiService } from 'src/shared/google/vertex-ai/vertex-ai.service';
import { GoogleGenAiModelsEnum } from 'src/shared/google/vertex-ai/vertex-ai.interface';
import { PromptService } from './prompt.service';

@Injectable()
export class WhatsAppWebhookService {
  client: WABAClient;

  constructor(
    private mutateMessageService: MutateMessageService,
    private mutateUserService: MutateUserService,
    private googleCloudStorageService: GoogleCloudStorageService,
    private googleSpeechService: GoogleSpeechService,
    private googleTextToSpeechService: GoogleTextToSpeechService,
    private googleVertexAiService: GoogleVertexAiService,
    private promptService: PromptService,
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
    }

    if (message.type === 'image' && message.image) {
      const mediaData = await this.client.getMedia(message.image.id);
      const imagePath = await this.downloadMedia(
        message.image.id,
        message.id,
        user,
      );

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: message.image.caption,
          timestamp: message.timestamp,
          media: {
            url: imagePath,
            mimeType: mediaData.mime_type,
          },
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
    }

    if (message.type === 'video' && message.video) {
      const mediaData = await this.client.getMedia(message.video.id);
      const videoPath = await this.downloadMedia(
        message.video.id,
        message.id,
        user,
      );

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: message.video.caption,
          timestamp: message.timestamp,
          media: {
            url: videoPath,
            mimeType: mediaData.mime_type,
          },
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
    }

    if (message.type === 'audio' && message.audio) {
      const mediaData = await this.client.getMedia(message.audio.id);
      const audioPath = await this.downloadMedia(
        message.audio.id,
        message.id,
        user,
      );

      // Transcrever o áudio usando Google Speech-to-Text
      const gcsUri = `gs://${IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO}/${audioPath}`;
      const transcription =
        await this.googleSpeechService.transcribeAudioFromUrl(gcsUri, 'pt-BR');

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: transcription,
          timestamp: message.timestamp,
          media: {
            url: audioPath,
            mimeType: mediaData.mime_type,
          },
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

      // Responder com áudio
      await this.respondWithAudio(message, transcription, user, contact);
      return; // Retorna aqui para não enviar a mensagem de texto padrão
    }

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

  private async respondWithAudio(
    message: WebhookMessage,
    transcription: string,
    userId: Types.ObjectId,
    contact: WebhookContact,
  ) {
    try {
      // 1. Gerar resposta com IA usando streaming para ser mais rápido
      const aiPrompt = this.promptService.getAudioResponsePrompt(
        transcription,
        contact.profile.name,
      );

      // Usar streaming para respostas mais rápidas
      let responseText = '';
      const aiStream = this.googleVertexAiService.generateContentStream(
        aiPrompt,
        GoogleGenAiModelsEnum.GEMINI_2_0_FLASH_001,
      );

      for await (const chunk of aiStream) {
        responseText += chunk.text;
      }

      // Fallback se não houver resposta
      if (!responseText.trim()) {
        responseText = this.promptService.getOffTopicRedirectPrompt();
      }

      // 2. Converter resposta em áudio (Text-to-Speech)
      const audioBuffer =
        await this.googleTextToSpeechService.synthesizeSpeech(responseText);

      // 3. Upload do áudio para GCS
      const responseAudioId = `response-${message.id}`;
      const filename = `${responseAudioId}.ogg`;
      const folderPath = `assets/${userId}/responses`;

      const audioStream = new Readable();
      audioStream.push(audioBuffer);
      audioStream.push(null);

      const multerFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: filename,
        encoding: '7bit',
        mimetype: 'audio/ogg',
        size: audioBuffer.length,
        buffer: audioBuffer,
        stream: audioStream,
        destination: '',
        filename: '',
        path: '',
      };

      const uploadResult = await this.googleCloudStorageService.uploadFile(
        folderPath,
        filename,
        multerFile,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false, // Não usar makePublic, vamos usar signed URL
      );

      // 4. Gerar signed URL (válida por 24 horas)
      const signedUrl = await this.googleCloudStorageService.getSignedUrl(
        uploadResult.path,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false,
        24 * 60 * 60 * 1000, // 24 horas
      );

      // 5. Enviar áudio via WhatsApp
      await this.client.markMessageAsRead(message.id);

      await this.client.sendMessage({
        type: 'audio',
        to: message.from,
        audio: {
          link: signedUrl,
        },
        context: {
          message_id: message.id,
        },
      });

      console.log(`Audio response sent to ${message.from}: ${responseText}`);
    } catch (error) {
      console.error('Error responding with audio:', error);

      // Fallback: enviar resposta em texto se falhar
      await this.client.sendMessage({
        type: 'text',
        to: message.from,
        text: {
          body: 'Desculpe, tive um problema ao processar sua mensagem de áudio.',
        },
        context: {
          message_id: message.id,
        },
      });
    }
  }

  private async downloadMedia(
    mediaId: string,
    messageId: string,
    userId: Types.ObjectId,
  ): Promise<string> {
    try {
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
      const fileBuffer = Buffer.from(buffer);

      const mimeType = mediaData.mime_type;
      const ext = mimeType.split('/')[1] || 'jpg';
      const filename = `${messageId}.${ext}`;

      let mediaType = 'other';
      if (mimeType.startsWith('image/')) {
        mediaType = 'photos';
      } else if (mimeType.startsWith('video/')) {
        mediaType = 'videos';
      } else if (mimeType.startsWith('audio/')) {
        mediaType = 'audios';
      }

      const folderPath = `assets/${userId}/${mediaType}`;

      const stream = new Readable();
      stream.push(fileBuffer);
      stream.push(null);

      const multerFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: filename,
        encoding: '7bit',
        mimetype: mimeType,
        size: fileBuffer.length,
        buffer: fileBuffer,
        stream: stream,
        destination: '',
        filename: '',
        path: '',
      };

      const uploadResult = await this.googleCloudStorageService.uploadFile(
        folderPath,
        filename,
        multerFile,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false,
      );

      console.log(`Media uploaded to GCS: ${uploadResult.path}`);
      return uploadResult.path;
    } catch (error) {
      console.error('Error downloading media:', error);
      throw error;
    }
  }
}
