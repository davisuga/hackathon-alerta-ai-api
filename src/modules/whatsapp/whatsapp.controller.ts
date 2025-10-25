import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { WhatsAppWebhookService } from './webhook/webhook.service';

@Controller('api/whatsapp')
export class WhatsAppController {
  constructor(private whatsAppWebhookService: WhatsAppWebhookService) {}

  @Get('webhook')
  async metaValidation(@Query() query: any) {
    console.log({ metaValidation: query });
    if ('hub.challenge' in query) {
      return query['hub.challenge'];
    } else {
      return query;
    }
  }

  @Post('webhook')
  async webhook(@Body() body: any) {
    return await this.whatsAppWebhookService.execute(body);
  }
}
