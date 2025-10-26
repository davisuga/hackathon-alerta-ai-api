import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { writeFileSync } from 'fs';
import { join } from 'path';

async function bootstrap() {
  process.env.TZ = 'America/Sao_Paulo';

  process.env.LAST_DEPLOY = new Date().toISOString();

  // Create credentials file from GOOGLE_APPLICATION_CREDENTIALS_JSON
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
    throw new Error('GOOGLE_APPLICATION_CREDENTIALS_JSON environment variable is required');
  }

  const credentialsPath = join(process.cwd(), 'resources', 'google-credentials.json');
  writeFileSync(credentialsPath, process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
  process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath;

  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT || 9999;

  app.enableCors();
  await app.listen(port, '0.0.0.0');


  console.log(`🚀 Application is running on port ${port}`);
}
bootstrap();
