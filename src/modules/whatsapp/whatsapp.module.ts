import { forwardRef, Module } from '@nestjs/common';

import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppWebhookService } from './webhook/webhook.service';
import { MessageModule } from '../messages/message.module';
import { GoogleCloudStorageService } from 'src/shared/google/cloud/google-cloud-storage.service';

@Module({
  imports: [forwardRef(() => MessageModule)],
  controllers: [WhatsAppController],
  providers: [WhatsAppWebhookService, GoogleCloudStorageService],
})
export class WhatsappModule {}
