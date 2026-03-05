import { AppModule } from './app.module';
import { ConsoleLogger, VERSION_NEUTRAL, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Env } from './common/utils/env.util';

// oxlint-disable-next-line explicit-function-return-type
export async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new ConsoleLogger({
      logLevels: [
        ...(Env.isDev() ? ['debug' as const] : []),
        'verbose',
        'log',
        'warn',
        'error',
        'fatal',
      ],
    }),
  });

  // Trust requests from the loopback address
  app.set('trust proxy', 'loopback');

  app.enableCors({ origin: ['*'] });

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: VERSION_NEUTRAL,
  });

  app.enableShutdownHooks();

  return app;
}
