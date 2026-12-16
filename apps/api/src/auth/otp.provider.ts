import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import twilio from 'twilio';
import { CONFIG, type Config } from '../config';
import { DB, type Db } from '../db/client';
import { devOtpCodes } from '../db/schema';

/** Sends and checks one-time SMS sign-in codes. */
export interface OtpProvider {
  /** Returns the code itself only for the dev provider outside production, to make local testing easy. */
  start(phone: string): Promise<{ devCode?: string }>;
  check(phone: string, code: string): Promise<boolean>;
}

export const OTP_PROVIDER = Symbol('OTP_PROVIDER');

/** Twilio Verify: Twilio generates, texts and checks the code, and handles rate limits and fraud checks. */
export class TwilioOtpProvider implements OtpProvider {
  private readonly client: ReturnType<typeof twilio>;
  private readonly serviceSid: string;

  constructor(config: Config) {
    this.client = twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN);
    this.serviceSid = config.TWILIO_VERIFY_SERVICE_SID!;
  }

  async start(phone: string) {
    await this.client.verify.v2.services(this.serviceSid).verifications.create({ to: phone, channel: 'sms' });
    return {};
  }

  async check(phone: string, code: string) {
    try {
      const r = await this.client.verify.v2.services(this.serviceSid).verificationChecks.create({ to: phone, code });
      return r.status === 'approved';
    } catch {
      // Twilio answers 404 once a verification has expired or was already used.
      return false;
    }
  }
}

const MAX_ATTEMPTS = 5;
const hash = (phone: string, code: string) => createHash('sha256').update(`${phone}:${code}`).digest();

/** Local development: logs the code instead of texting it. Refused in production by config validation. */
@Injectable()
export class DevOtpProvider implements OtpProvider {
  private readonly log = new Logger('DevOtp');

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  async start(phone: string) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const row = { codeHash: hash(phone, code).toString('hex'), attempts: 0, expiresAt: new Date(Date.now() + 10 * 60_000) };
    await this.db.insert(devOtpCodes).values({ phone, ...row }).onConflictDoUpdate({ target: devOtpCodes.phone, set: row });
    this.log.log(`Sign-in code for ${phone}: ${code}`);
    return this.config.NODE_ENV === 'production' ? {} : { devCode: code };
  }

  async check(phone: string, code: string) {
    const [row] = await this.db
      .update(devOtpCodes)
      .set({ attempts: sql`${devOtpCodes.attempts} + 1` })
      .where(eq(devOtpCodes.phone, phone))
      .returning();
    if (!row) return false;
    if (row.attempts > MAX_ATTEMPTS) {
      throw new HttpException('Too many attempts. Request a new code.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const ok = row.expiresAt > new Date() && timingSafeEqual(Buffer.from(row.codeHash, 'hex'), hash(phone, code));
    if (ok) await this.db.delete(devOtpCodes).where(eq(devOtpCodes.phone, phone));
    return ok;
  }
}
