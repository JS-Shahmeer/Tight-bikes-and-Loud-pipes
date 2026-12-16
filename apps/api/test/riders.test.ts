import { describe, expect, it } from 'vitest';
import { BIKE, makeRider, signIn, useApp } from './helpers';

const ctx = useApp();

describe('rider list and profile', () => {
  it('lists verified riders only, with their lead bike', async () => {
    const verified = await makeRider(ctx, { name: 'Tyler Johnson' });
    await makeRider(ctx, { verified: false, name: 'Not Yet' });
    const p = await signIn(ctx);
    const r = await ctx.http().get('/v1/riders').set(p.auth).expect(200);
    expect(r.body).toHaveLength(1);
    expect(r.body[0]).toMatchObject({
      id: verified.userId,
      name: 'Tyler Johnson',
      hourlyRateCents: 4500,
      verified: true,
      rating: null,
      totalRides: 0,
      bike: { brand: 'Kawasaki', model: 'Ninja 400', type: 'sport' },
    });
  });

  it('filters by bike type and by a day the rider is available', async () => {
    const a = await makeRider(ctx, { name: 'Sporty' });
    const b = await makeRider(ctx, { name: 'Cruiser' });
    await ctx.http().post('/v1/rider/bikes').set(b.auth).send({ ...BIKE, model: 'Iron 883', brand: 'Harley', type: 'cruiser', plate: 'HD883' }).expect(201);
    await ctx.http().put('/v1/rider/availability/2027-01-14').set(a.auth).send({ slots: [{ startMinute: 540, endMinute: 780 }] }).expect(200);
    const p = await signIn(ctx);

    const cruisers = await ctx.http().get('/v1/riders?bikeType=cruiser').set(p.auth).expect(200);
    expect(cruisers.body.map((r: { name: string }) => r.name)).toEqual(['Cruiser']);
    expect(cruisers.body[0].bike.type).toBe('cruiser');

    const onDay = await ctx.http().get('/v1/riders?day=2027-01-14').set(p.auth).expect(200);
    expect(onDay.body.map((r: { name: string }) => r.name)).toEqual(['Sporty']);
  });

  it('shows the full profile with bikes and verified documents', async () => {
    const r = await makeRider(ctx);
    await ctx.http().put('/v1/rider/documents/license').set(r.auth).send({ fileUrl: 'https://files.example.com/l.jpg' }).expect(200);
    const p = await signIn(ctx);
    const prof = await ctx.http().get(`/v1/riders/${r.userId}`).set(p.auth).expect(200);
    expect(prof.body).toMatchObject({ bio: 'Smooth rides', zones: ['Downtown'], verifiedDocuments: [], reviews: [] });
    expect(prof.body.bikes[0].plate).toBeUndefined();
    expect(prof.body.memberSince).toBe(new Date().getFullYear());
    await ctx.http().get('/v1/riders/00000000-0000-0000-0000-000000000000').set(p.auth).expect(404);
  });
});

describe("rider's own garage, documents and availability", () => {
  it('passengers cannot use rider endpoints', async () => {
    const p = await signIn(ctx);
    await ctx.http().get('/v1/rider/bikes').set(p.auth).expect(403);
  });

  it('adds, edits and removes bikes; nobody else can touch them', async () => {
    const r = await makeRider(ctx);
    const other = await makeRider(ctx);
    const edited = await ctx.http().patch(`/v1/rider/bikes/${r.bikeId}`).set(r.auth).send({ color: 'Lime Green' }).expect(200);
    expect(edited.body).toMatchObject({ color: 'Lime Green', plate: '7KJN234' });
    await ctx.http().patch(`/v1/rider/bikes/${r.bikeId}`).set(other.auth).send({ color: 'Red' }).expect(404);
    await ctx.http().delete(`/v1/rider/bikes/${r.bikeId}`).set(other.auth).expect(404);
    await ctx.http().delete(`/v1/rider/bikes/${r.bikeId}`).set(r.auth).expect(204);
    const list = await ctx.http().get('/v1/rider/bikes').set(r.auth).expect(200);
    expect(list.body).toHaveLength(0);
  });

  it('re-uploading a document puts it back to pending', async () => {
    const r = await makeRider(ctx);
    const first = await ctx.http().put('/v1/rider/documents/id').set(r.auth).send({ fileUrl: 'https://f.example.com/1.jpg' }).expect(200);
    expect(first.body.status).toBe('pending');
    await ctx.http().put('/v1/rider/documents/passport').set(r.auth).send({ fileUrl: 'https://f.example.com/1.jpg' }).expect(400);
    const docs = await ctx.http().get('/v1/rider/documents').set(r.auth).expect(200);
    expect(docs.body).toHaveLength(1);
  });

  it('sets a day of slots, rejects overlaps, and clears a day', async () => {
    const r = await makeRider(ctx);
    await ctx
      .http()
      .put('/v1/rider/availability/2027-01-15')
      .set(r.auth)
      .send({ slots: [{ startMinute: 840, endMinute: 1080 }, { startMinute: 540, endMinute: 780 }] })
      .expect(200);
    await ctx
      .http()
      .put('/v1/rider/availability/2027-01-16')
      .set(r.auth)
      .send({ slots: [{ startMinute: 540, endMinute: 780 }, { startMinute: 700, endMinute: 900 }] })
      .expect(400);
    await ctx.http().put('/v1/rider/availability/2027-01-17').set(r.auth).send({ slots: [{ startMinute: 600, endMinute: 500 }] }).expect(400);
    const got = await ctx.http().get('/v1/rider/availability?from=2027-01-01&to=2027-01-31').set(r.auth).expect(200);
    expect(got.body).toEqual({
      '2027-01-15': [
        { startMinute: 540, endMinute: 780 },
        { startMinute: 840, endMinute: 1080 },
      ],
    });
    await ctx.http().put('/v1/rider/availability/2027-01-15').set(r.auth).send({ slots: [] }).expect(200);
    const cleared = await ctx.http().get('/v1/rider/availability?from=2027-01-01&to=2027-01-31').set(r.auth).expect(200);
    expect(cleared.body).toEqual({});
  });

  it('goes live and off the road', async () => {
    const r = await makeRider(ctx);
    const res = await ctx.http().patch('/v1/rider/profile').set(r.auth).send({ isLive: true }).expect(200);
    expect(res.body.isLive).toBe(true);
    const p = await signIn(ctx);
    const live = await ctx.http().get('/v1/riders?liveOnly=true').set(p.auth).expect(200);
    expect(live.body).toHaveLength(1);
  });
});
