import { WABAClient, WABAErrorAPI } from 'whatsapp-business';
import { Injectable } from '@nestjs/common';

@Injectable()
export class WhatsAppWebhookService {
  client: WABAClient;

  constructor() {
    const envVars = {
      apiToken: 'META_TOKEN',
      accountId: 'META_ACCOUNT_ID',
      phoneId: 'META_BUSINESS_PHONE_ID',
    };

    const config = Object.entries(envVars).reduce(
      (acc, [key, envVar]) => {
        const value = process.env[envVar];
        if (!value) {
          throw new Error(`${envVar} environment variable is required`);
        }
        acc[key] = value;
        return acc;
      },
      {} as Record<string, string>,
    );

    this.client = new WABAClient(config as any);
  }

  async onModuleInit() {
    try {
      const res = await this.client.getBusinessPhoneNumbers();

      const helloWorld = await this.client.sendMessage({
        to: process.env.META_TEST_NUMBER!,
        type: 'text',
        text: {
          body: 'Hello, this is a test message from WhatsApp Business API!',
        },
      });

      console.log(res);
    } catch (err) {
      const error: WABAErrorAPI = err;
      console.error(error.message);
    }
  }
}
