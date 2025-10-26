import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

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

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Mainha - CATe API')
    .setDescription('API da assistente virtual Mainha do CATe (Centro de Apoio ao Trabalho) - Prefeitura de São Paulo')
    .setVersion('1.0')
    .addTag('User Profile', 'Endpoints para consulta de perfis de usuários')
    .addTag('WhatsApp', 'Webhook do WhatsApp Business API')
    .addTag('Health Check', 'Health check da aplicação')
    .addTag('Recommended Jobs', 'Vagas recomendadas')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT || 9999;

  app.enableCors();
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Application is running on port ${port}`);
  console.log(`📚 API Documentation available at http://localhost:${port}/docs`);
}
bootstrap();
