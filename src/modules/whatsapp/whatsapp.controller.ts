import { Body, Controller, Get, Post, Query } from '@nestjs/common';

@Controller('api/whatsapp')
export class WhatsAppController {
  constructor() {}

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
    console.log({ body: JSON.stringify(body) });
    return body;
  }
}
