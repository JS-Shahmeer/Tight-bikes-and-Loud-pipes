import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule, type AppDeps } from './app.module';

/** Builds the HTTP app. Shared by main.ts and the tests. */
export async function createApp(deps: AppDeps, logger = true) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.create(deps), {
    logger: logger ? ['log', 'warn', 'error'] : false,
  });
  app.disable('x-powered-by');
  app.enableCors();
  app.enableShutdownHooks();
  return app;
}
