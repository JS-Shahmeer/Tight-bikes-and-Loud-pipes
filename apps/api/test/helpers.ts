import type { INestApplication } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createApp } from '../src/app';
import { SOCIAL_VERIFIER, type SocialVerifier } from '../src/auth/social.verifier';
import { loadConfig } from '../src/config';
import { createDb, type Db } from '../src/db/client';
import { riderProfiles } from '../src/db/schema';
import { TEST_DB_URL } from './global-setup';

/** Fake Google/Apple: the token "google:<sub>:<email>" or "apple:<sub>" stands in for a signed ID token. */
const fakeSocial: SocialVerifier = {
  async google(t) {
    const [kind, subject, email] = t.split(':');
    if (kind !== 'google') throw Object.assign(new Error('bad'), { status: 401 });
    return { subject, email, name: 'Google User' };
  },
  async apple(t) {
    const [kind, subject] = t.split(':');
    if (kind !== 'apple') throw Object.assign(new Error('bad'), { status: 401 });
    return { subject };
  },
};

export type Ctx = { app: INestApplication; db: Db; http: () => ReturnType<typeof request> };

/** Boots the API against the test database and wipes every table before each test. */
export function useApp(): Ctx {
  const ctx = {} as Ctx;
  beforeAll(async () => {
    const config = loadConfig({ NODE_ENV: 'test', DATABASE_URL: TEST_DB_URL, SMS_PROVIDER: 'dev' });
    const { db, pool } = createDb(TEST_DB_URL);
    ctx.db = db;
    ctx.app = await createApp({ config, db, pool, overrides: [{ provide: SOCIAL_VERIFIER, useValue: fakeSocial }] }, false);
    await ctx.app.init();
    ctx.http = () => request(ctx.app.getHttpServer());
  });
  beforeEach(async () => {
    await ctx.db.execute(sql`
      truncate users, auth_identities, sessions, dev_otp_codes, rider_profiles, bikes, rider_documents,
        availability_slots, bookings, booking_stops, ratings, messages cascade`);
  });
  afterAll(async () => {
    await ctx.app?.close();
  });
  return ctx;
}

let phoneSeq = 0;
export const newPhone = () => `+1415555${String(1000 + phoneSeq++).slice(-4)}`;

export type Session = { token: string; refreshToken: string; userId: string; auth: { Authorization: string } };

export async function signIn(ctx: Ctx, phone = newPhone()): Promise<Session> {
  const start = await ctx.http().post('/v1/auth/otp/start').send({ phone }).expect(202);
  const res = await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: start.body.devCode }).expect(200);
  return {
    token: res.body.accessToken,
    refreshToken: res.body.refreshToken,
    userId: res.body.user.id,
    auth: { Authorization: `Bearer ${res.body.accessToken}` },
  };
}

export const BIKE = {
  brand: 'Kawasaki',
  model: 'Ninja 400',
  year: 2022,
  engine: '399cc',
  color: 'Matte Black',
  plate: '7kjn234',
  type: 'sport' as const,
};

/** A signed-in rider at $45/h with one bike. Verified unless told otherwise. */
export async function makeRider(ctx: Ctx, opts: { verified?: boolean; rateCents?: number; name?: string } = {}) {
  const s = await signIn(ctx);
  await ctx.http().patch('/v1/me').set(s.auth).send({ name: opts.name ?? 'Tyler Johnson' }).expect(200);
  await ctx
    .http()
    .post('/v1/me/rider')
    .set(s.auth)
    .send({ bio: 'Smooth rides', hourlyRateCents: opts.rateCents ?? 4500, zones: ['Downtown'] })
    .expect(201);
  const bike = await ctx.http().post('/v1/rider/bikes').set(s.auth).send(BIKE).expect(201);
  if (opts.verified !== false) {
    await ctx.db.update(riderProfiles).set({ verified: true }).where(eq(riderProfiles.userId, s.userId));
  }
  return { ...s, bikeId: bike.body.id as string };
}

export const STOPS = [
  { name: 'The Garage', address: '22 Piston Alley', lat: -33.87, lng: 151.21 },
  { name: 'Redline Gym', address: '19 Torque Lane', lat: -33.88, lng: 151.2 },
  { name: 'Chrome Works', address: '8 Foundry Rd', lat: -33.89, lng: 151.19 },
];
