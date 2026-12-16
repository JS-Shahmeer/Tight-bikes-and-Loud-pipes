import { Controller, Get, Inject, Module, type DynamicModule, type OnApplicationShutdown, type Provider } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { sql } from 'drizzle-orm';
import type { Pool } from 'pg';
import { AuthController } from './auth/auth.controller';
import { AuthGuard } from './auth/auth.guard';
import { AuthService } from './auth/auth.service';
import { DevOtpProvider, OTP_PROVIDER, TwilioOtpProvider } from './auth/otp.provider';
import { RealSocialVerifier, SOCIAL_VERIFIER } from './auth/social.verifier';
import { TokensService } from './auth/tokens.service';
import { BookingsController } from './bookings/bookings.controller';
import { BookingsService } from './bookings/bookings.service';
import { ChatController } from './chat/chat.controller';
import { ChatService } from './chat/chat.service';
import { Public } from './common/http';
import { CONFIG, type Config } from './config';
import { DB, type Db } from './db/client';
import { RiderSelfController, RidersController } from './riders/riders.controller';
import { RidersService } from './riders/riders.service';
import { MeController } from './users/me.controller';
import { UsersService } from './users/users.service';

const POOL = Symbol('POOL');

@Public()
@Controller()
class HealthController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('health')
  async health() {
    await this.db.execute(sql`select 1`);
    return { ok: true };
  }
}

class PoolCloser implements OnApplicationShutdown {
  constructor(@Inject(POOL) private readonly pool: Pool) {}
  async onApplicationShutdown() {
    await this.pool.end();
  }
}

export type AppDeps = {
  config: Config;
  db: Db;
  pool: Pool;
  /** Tests swap these for fakes. */
  overrides?: Provider[];
};

@Module({})
export class AppModule {
  static create({ config, db, pool, overrides = [] }: AppDeps): DynamicModule {
    return {
      module: AppModule,
      controllers: [
        HealthController,
        AuthController,
        MeController,
        RidersController,
        RiderSelfController,
        BookingsController,
        ChatController,
      ],
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: DB, useValue: db },
        { provide: POOL, useValue: pool },
        PoolCloser,
        TokensService,
        AuthService,
        UsersService,
        RidersService,
        BookingsService,
        ChatService,
        DevOtpProvider,
        {
          provide: OTP_PROVIDER,
          inject: [DevOtpProvider],
          useFactory: (dev: DevOtpProvider) => (config.SMS_PROVIDER === 'twilio' ? new TwilioOtpProvider(config) : dev),
        },
        { provide: SOCIAL_VERIFIER, useClass: RealSocialVerifier },
        { provide: APP_GUARD, useClass: AuthGuard },
        ...overrides,
      ],
    };
  }
}
