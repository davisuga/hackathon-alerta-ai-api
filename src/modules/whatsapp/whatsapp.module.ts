import { forwardRef, Module } from '@nestjs/common';

import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppWebhookService } from './webhook/webhook.service';
import { PromptService } from './webhook/prompt.service';
import { MessageModule } from '../messages/message.module';
import { GoogleCloudStorageService } from 'src/shared/google/cloud/google-cloud-storage.service';
import { GoogleSpeechService } from 'src/shared/google/speech/google-speech.service';
import { GoogleTextToSpeechService } from 'src/shared/google/text-to-speech/google-text-to-speech.service';
import { UserModule } from '../user/user.module';
import { GoogleVertexAiService } from 'src/shared/google/vertex-ai/vertex-ai.service';

@Module({
  imports: [forwardRef(() => MessageModule), forwardRef(() => UserModule)],
  controllers: [WhatsAppController],
  providers: [
    WhatsAppWebhookService,
    PromptService,
    GoogleCloudStorageService,
    GoogleSpeechService,
    GoogleTextToSpeechService,
    GoogleVertexAiService,
  ],
})
export class WhatsappModule {}
