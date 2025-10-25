import { forwardRef, Module } from '@nestjs/common';

import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppWebhookService } from './webhook/webhook.service';
import { MessageModule } from '../messages/message.module';

@Module({
  imports: [forwardRef(() => MessageModule)],
  controllers: [WhatsAppController],
  providers: [WhatsAppWebhookService],
})
export class WhatsappModule {}
