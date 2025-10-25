import { Module } from '@nestjs/common';

import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppWebhookService } from './webhook/webhook.service';

@Module({
  controllers: [WhatsAppController],
  providers: [WhatsAppWebhookService],
})
export class WhatsappModule {}
