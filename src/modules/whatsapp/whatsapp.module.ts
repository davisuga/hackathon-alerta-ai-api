import { forwardRef, Module } from '@nestjs/common';

import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppWebhookService } from './webhook/webhook.service';
import { MessageModule } from '../messages/message.module';
import { GoogleCloudStorageService } from 'src/shared/google/cloud/google-cloud-storage.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [forwardRef(() => MessageModule), forwardRef(() => UserModule)],
  controllers: [WhatsAppController],
  providers: [WhatsAppWebhookService, GoogleCloudStorageService],
})
export class WhatsappModule {}
