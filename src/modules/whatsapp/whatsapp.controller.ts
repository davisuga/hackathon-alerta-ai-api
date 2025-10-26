import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { WhatsAppWebhookService } from './webhook/webhook.service';

@ApiTags('WhatsApp')
@Controller('api/whatsapp')
export class WhatsAppController {
  constructor(private whatsAppWebhookService: WhatsAppWebhookService) {}

  @Get('webhook')
  @ApiOperation({
    summary: 'WhatsApp webhook verification',
    description: 'Meta/WhatsApp webhook verification endpoint for validating webhook URL'
  })
  @ApiResponse({ status: 200, description: 'Returns hub.challenge for Meta verification' })
  async metaValidation(@Query() query: any) {
    console.log({ metaValidation: query });
    if ('hub.challenge' in query) {
      return query['hub.challenge'];
    } else {
      return query;
    }
  }

  @Post('webhook')
  @ApiOperation({
    summary: 'WhatsApp webhook handler',
    description: 'Receives and processes incoming WhatsApp messages, including text and audio messages'
  })
  @ApiBody({ description: 'WhatsApp webhook payload from Meta' })
  @ApiResponse({ status: 200, description: 'Message processed successfully' })
  async webhook(@Body() body: any) {
    return await this.whatsAppWebhookService.execute(body);
  }
}
