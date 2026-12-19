import { ConfigService } from '@nestjs/config';
import { DevLogger } from './logger/dev.logger';
import { JsonLogger } from './logger/json.logger';
import { TSKVLogger } from './logger/tskv.logger';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppConfig } from './app.config.provider';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const format = app.get(ConfigService).get<string>('LOG_FORMAT');
  const logger =
    format === 'json'
      ? new JsonLogger()
      : format === 'tskv'
        ? new TSKVLogger()
        : new DevLogger();
  app.useLogger(logger);
  const config = app.get<AppConfig>('CONFIG');
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  await app.listen(config.port);
}
bootstrap();
