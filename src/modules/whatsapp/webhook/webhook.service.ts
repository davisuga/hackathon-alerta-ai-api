import { Injectable } from '@nestjs/common';

@Injectable()
export class WhatsAppWebhookService {
  metaToken = process.env.META_TOKEN;

  constructor() {
    if (!this.metaToken) {
      throw new Error('META_TOKEN environment variable is required');
    }
  }
}
