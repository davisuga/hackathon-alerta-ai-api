import { Controller, Get, Query } from '@nestjs/common';

@Controller('api/whatsapp')
export class WhatsAppController {
  constructor() {}

  @Get('webhook')
  async metaValidation(@Query() query: any) {
    console.log({ query });
    if ('hub.challenge' in query) {
      return query['hub.challenge'];
    } else {
      return query;
    }
  }
}
