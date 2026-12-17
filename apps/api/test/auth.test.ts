import { describe, expect, it } from 'vitest';
import { newPhone, signIn, useApp } from './helpers';

const ctx = useApp();

describe('phone sign-in', () => {
  it('creates the user on first sign-in and finds them the second time', async () => {
    const phone = newPhone();
    const start = await ctx.http().post('/v1/auth/otp/start').send({ phone }).expect(202);
    expect(start.body.devCode).toMatch(/^\d{6}$/);
    const first = await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: start.body.devCode }).expect(200);
    expect(first.body.isNewUser).toBe(true);
    expect(first.body.user).toMatchObject({ phone, isRider: false, activeRole: 'passenger' });

    const again = await ctx.http().post('/v1/auth/otp/start').send({ phone });
    const second = await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: again.body.devCode }).expect(200);
    expect(second.body.isNewUser).toBe(false);
    expect(second.body.user.id).toBe(first.body.user.id);
  });

  it('accepts Australian numbers and rejects others', async () => {
    await ctx.http().post('/v1/auth/otp/start').send({ phone: '+61412345678' }).expect(202);
    await ctx.http().post('/v1/auth/otp/start').send({ phone: '+923001234567' }).expect(400);
    await ctx.http().post('/v1/auth/otp/start').send({ phone: '4155550123' }).expect(400);
  });

  it('rejects a wrong code, and a used code cannot be reused', async () => {
    const phone = newPhone();
    const { body } = await ctx.http().post('/v1/auth/otp/start').send({ phone });
    const wrong = body.devCode === '000000' ? '111111' : '000000';
    await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: wrong }).expect(401);
    await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: body.devCode }).expect(200);
    await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: body.devCode }).expect(401);
  });

  it('locks a code after 5 wrong attempts', async () => {
    const phone = newPhone();
    const { body } = await ctx.http().post('/v1/auth/otp/start').send({ phone });
    const wrong = body.devCode === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: wrong }).expect(401);
    await ctx.http().post('/v1/auth/otp/verify').send({ phone, code: body.devCode }).expect(429);
  });
});

describe('sessions', () => {
  it('needs a token for private routes', async () => {
    await ctx.http().get('/v1/me').expect(401);
    await ctx.http().get('/v1/me').set('Authorization', 'Bearer nope').expect(401);
    const s = await signIn(ctx);
    await ctx.http().get('/v1/me').set(s.auth).expect(200);
  });

  it('rotates refresh tokens: the old one stops working', async () => {
    const s = await signIn(ctx);
    const r = await ctx.http().post('/v1/auth/refresh').send({ refreshToken: s.refreshToken }).expect(200);
    expect(r.body.accessToken).toBeTruthy();
    await ctx.http().post('/v1/auth/refresh').send({ refreshToken: s.refreshToken }).expect(401);
    await ctx.http().post('/v1/auth/refresh').send({ refreshToken: r.body.refreshToken }).expect(200);
  });

  it('logout revokes the refresh token', async () => {
    const s = await signIn(ctx);
    await ctx.http().post('/v1/auth/logout').send({ refreshToken: s.refreshToken }).expect(204);
    await ctx.http().post('/v1/auth/refresh').send({ refreshToken: s.refreshToken }).expect(401);
  });
});

describe('Google and Apple sign-in', () => {
  it('signs in with Google and keeps the same account next time', async () => {
    const a = await ctx.http().post('/v1/auth/google').send({ idToken: 'google:sub-1:dizzy@example.com' }).expect(200);
    expect(a.body.user).toMatchObject({ email: 'dizzy@example.com', name: 'Google User' });
    const b = await ctx.http().post('/v1/auth/google').send({ idToken: 'google:sub-1:dizzy@example.com' }).expect(200);
    expect(b.body.user.id).toBe(a.body.user.id);
  });

  it('a second account with the same email signs in without taking the email', async () => {
    await ctx.http().post('/v1/auth/google').send({ idToken: 'google:sub-1:same@example.com' }).expect(200);
    const b = await ctx.http().post('/v1/auth/google').send({ idToken: 'google:sub-2:same@example.com' }).expect(200);
    expect(b.body.user.email).toBeNull();
  });

  it('signs in with Apple using the name the app forwards', async () => {
    const r = await ctx.http().post('/v1/auth/apple').send({ identityToken: 'apple:apple-sub-1', name: 'Dizzy Malik' }).expect(200);
    expect(r.body.user.name).toBe('Dizzy Malik');
  });
});

describe('profile', () => {
  it('edits the profile and normalises the handle', async () => {
    const s = await signIn(ctx);
    const r = await ctx.http().patch('/v1/me').set(s.auth).send({ name: 'Dizzy Malik', handle: 'Throttle_Dizzy' }).expect(200);
    expect(r.body).toMatchObject({ name: 'Dizzy Malik', handle: '@throttle_dizzy' });
    const other = await signIn(ctx);
    await ctx.http().patch('/v1/me').set(other.auth).send({ handle: '@throttle_dizzy' }).expect(409);
  });

  it('only registered riders can switch to rider mode', async () => {
    const s = await signIn(ctx);
    await ctx.http().patch('/v1/me').set(s.auth).send({ activeRole: 'rider' }).expect(400);
    const r = await ctx.http().post('/v1/me/rider').set(s.auth).send({ hourlyRateCents: 4500 }).expect(201);
    expect(r.body).toMatchObject({ isRider: true, activeRole: 'rider' });
    await ctx.http().patch('/v1/me').set(s.auth).send({ activeRole: 'passenger' }).expect(200);
  });
});
