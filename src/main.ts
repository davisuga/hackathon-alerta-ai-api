import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  process.env.TZ = 'America/Sao_Paulo';

  process.env.LAST_DEPLOY = new Date().toISOString();

  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT || 9999;

  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Application is running on port ${port}`);
}
bootstrap();
