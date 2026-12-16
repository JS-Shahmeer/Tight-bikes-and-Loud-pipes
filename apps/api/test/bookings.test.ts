import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { bookings } from '../src/db/schema';
import { makeRider, signIn, STOPS, useApp, type Session } from './helpers';

const ctx = useApp();

const asap = (requests: { riderId: string; bikeId?: string }[], extra: object = {}) => ({
  requests,
  type: 'asap',
  estimatedHours: 2.5,
  stops: STOPS,
  ...extra,
});

async function request(p: Session, riderIds: { riderId: string; bikeId?: string }[]) {
  const r = await ctx.http().post('/v1/bookings').set(p.auth).send(asap(riderIds)).expect(201);
  return r.body as { requestGroupId: string; bookings: { id: string; fareCents: number }[] };
}

describe('requesting a ride', () => {
  it('prices each request from the rider’s rate and lays out the route', async () => {
    const tyler = await makeRider(ctx, { rateCents: 4500 });
    const marcus = await makeRider(ctx, { rateCents: 5500, name: 'Marcus Webb' });
    const p = await signIn(ctx);
    const g = await request(p, [{ riderId: tyler.userId, bikeId: tyler.bikeId }, { riderId: marcus.userId }]);
    expect(g.bookings).toHaveLength(2);
    const [a, b] = g.bookings as Array<Record<string, any>>;
    expect(a).toMatchObject({ status: 'requested', fareCents: 11250, commissionCents: 1125, riderNetCents: 10125 });
    expect(a.stops.map((s: { role: string }) => s.role)).toEqual(['pickup', 'stop', 'dropoff']);
    expect(a.bike.model).toBe('Ninja 400');
    expect(b).toMatchObject({ fareCents: 13750, bike: null });
    const minutes = (new Date(a.expiresAt).getTime() - Date.now()) / 60_000;
    expect(minutes).toBeGreaterThan(29);
    expect(minutes).toBeLessThanOrEqual(30);
  });

  it('rejects bad requests', async () => {
    const tyler = await makeRider(ctx);
    const unverified = await makeRider(ctx, { verified: false });
    const other = await makeRider(ctx);
    const p = await signIn(ctx);
    const send = (body: object) => ctx.http().post('/v1/bookings').set(p.auth).send(body);
    await send(asap([{ riderId: unverified.userId }])).expect(400);
    await send(asap([{ riderId: tyler.userId, bikeId: other.bikeId }])).expect(400);
    await send(asap([{ riderId: tyler.userId }, { riderId: tyler.userId }])).expect(400);
    await send(asap([{ riderId: tyler.userId }], { stops: [STOPS[0]] })).expect(400);
    await send(asap([{ riderId: tyler.userId }], { estimatedHours: 1.1 })).expect(400);
    await send(asap([{ riderId: tyler.userId }], { type: 'scheduled' })).expect(400);
    await send(asap([{ riderId: tyler.userId }], { type: 'scheduled', scheduledAt: new Date(Date.now() + 60_000) })).expect(400);
    await ctx.http().post('/v1/bookings').set(tyler.auth).send(asap([{ riderId: tyler.userId }])).expect(400);
  });

  it('a scheduled request stays open for up to 24 hours', async () => {
    const tyler = await makeRider(ctx);
    const p = await signIn(ctx);
    const at = new Date(Date.now() + 3 * 86_400_000);
    const r = await ctx
      .http()
      .post('/v1/bookings')
      .set(p.auth)
      .send(asap([{ riderId: tyler.userId }], { type: 'scheduled', scheduledAt: at.toISOString() }))
      .expect(201);
    const hours = (new Date(r.body.expiresAt).getTime() - Date.now()) / 3_600_000;
    expect(hours).toBeGreaterThan(23.9);
    expect(r.body.bookings[0].scheduledAt).toBe(at.toISOString());
  });
});

describe('answering a request', () => {
  it('first rider to accept wins; the others are released', async () => {
    const tyler = await makeRider(ctx);
    const marcus = await makeRider(ctx);
    const p = await signIn(ctx);
    const g = await request(p, [{ riderId: tyler.userId }, { riderId: marcus.userId }]);
    const [forTyler, forMarcus] = g.bookings;

    const inbox = await ctx.http().get('/v1/bookings?as=rider&scope=requests').set(marcus.auth).expect(200);
    expect(inbox.body).toHaveLength(1);

    await ctx.http().post(`/v1/bookings/${forTyler.id}/accept`).set(tyler.auth).expect(200);
    await ctx.http().post(`/v1/bookings/${forMarcus.id}/accept`).set(marcus.auth).expect(409);
    const released = await ctx.http().get(`/v1/bookings/${forMarcus.id}`).set(marcus.auth).expect(200);
    expect(released.body.status).toBe('cancelled');

    const upcoming = await ctx.http().get('/v1/bookings?as=passenger&scope=upcoming').set(p.auth).expect(200);
    expect(upcoming.body).toHaveLength(1);
    expect(upcoming.body[0]).toMatchObject({ status: 'accepted', route: ['The Garage', 'Redline Gym', 'Chrome Works'] });
  });

  it('two riders accepting at the same moment: exactly one gets it', async () => {
    const riders = await Promise.all([makeRider(ctx), makeRider(ctx), makeRider(ctx)]);
    const p = await signIn(ctx);
    const g = await request(p, riders.map((r) => ({ riderId: r.userId })));
    const results = await Promise.all(
      g.bookings.map((b, i) => ctx.http().post(`/v1/bookings/${b.id}/accept`).set(riders[i].auth)),
    );
    expect(results.map((r) => r.status).sort()).toEqual([200, 409, 409]);
  });

  it('only the asked rider can accept, and strangers cannot even see it', async () => {
    const tyler = await makeRider(ctx);
    const stranger = await makeRider(ctx);
    const p = await signIn(ctx);
    const [b] = (await request(p, [{ riderId: tyler.userId }])).bookings;
    await ctx.http().post(`/v1/bookings/${b.id}/accept`).set(p.auth).expect(403);
    await ctx.http().post(`/v1/bookings/${b.id}/accept`).set(stranger.auth).expect(404);
    await ctx.http().get(`/v1/bookings/${b.id}`).set(stranger.auth).expect(404);
  });

  it('expired requests cannot be accepted', async () => {
    const tyler = await makeRider(ctx);
    const p = await signIn(ctx);
    const [b] = (await request(p, [{ riderId: tyler.userId }])).bookings;
    await ctx.db.update(bookings).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(bookings.id, b.id));
    await ctx.http().post(`/v1/bookings/${b.id}/accept`).set(tyler.auth).expect(409);
    const got = await ctx.http().get(`/v1/bookings/${b.id}`).set(p.auth).expect(200);
    expect(got.body.status).toBe('expired');
  });

  it('declining, and the passenger withdrawing a request from everyone', async () => {
    const tyler = await makeRider(ctx);
    const marcus = await makeRider(ctx);
    const p = await signIn(ctx);
    const g = await request(p, [{ riderId: tyler.userId }, { riderId: marcus.userId }]);
    const d = await ctx.http().post(`/v1/bookings/${g.bookings[0].id}/decline`).set(tyler.auth).expect(200);
    expect(d.body.status).toBe('declined');
    await ctx.http().post(`/v1/bookings/${g.bookings[1].id}/cancel`).set(p.auth).expect(200);
    await ctx.http().post(`/v1/bookings/${g.bookings[1].id}/accept`).set(marcus.auth).expect(409);
  });
});

describe('the ride, payment and ratings', () => {
  it('runs a full ride end to end', async () => {
    const tyler = await makeRider(ctx, { rateCents: 4500 });
    const p = await signIn(ctx);
    await ctx.http().patch('/v1/me').set(p.auth).send({ name: 'Jordan Blake' }).expect(200);
    const [b] = (await request(p, [{ riderId: tyler.userId, bikeId: tyler.bikeId }])).bookings;
    const url = `/v1/bookings/${b.id}`;

    // Chat opens once accepted.
    await ctx.http().post(`${url}/messages`).set(p.auth).send({ body: 'Hi!' }).expect(409);
    await ctx.http().post(`${url}/accept`).set(tyler.auth).expect(200);
    await ctx.http().post(`${url}/messages`).set(p.auth).send({ body: "I'll be at the main entrance." }).expect(201);
    await ctx.http().post(`${url}/messages`).set(tyler.auth).send({ body: 'On my way, 5 mins out' }).expect(201);
    const threads = await ctx.http().get('/v1/chats').set(p.auth).expect(200);
    expect(threads.body[0]).toMatchObject({ lastMessage: 'On my way, 5 mins out', unread: 1, other: { name: 'Tyler Johnson' } });
    const msgs = await ctx.http().get(`${url}/messages`).set(p.auth).expect(200);
    expect(msgs.body.map((m: { mine: boolean }) => m.mine)).toEqual([true, false]);
    const after = await ctx.http().get('/v1/chats').set(p.auth).expect(200);
    expect(after.body[0].unread).toBe(0);

    // Only the rider starts; stops need both sides, in order.
    await ctx.http().post(`${url}/start`).set(p.auth).expect(403);
    await ctx.http().post(`${url}/start`).set(tyler.auth).expect(200);
    await ctx.http().post(`${url}/cancel`).set(p.auth).expect(409);
    await ctx.http().post(`${url}/stops/1/confirm`).set(tyler.auth).expect(409);
    for (const seq of [0, 1, 2]) {
      const r1 = await ctx.http().post(`${url}/stops/${seq}/confirm`).set(tyler.auth).expect(200);
      expect(r1.body.currentStop).toBe(seq);
      const r2 = await ctx.http().post(`${url}/stops/${seq}/confirm`).set(p.auth).expect(200);
      expect(r2.body.status).toBe(seq === 2 ? 'completed' : 'in_progress');
    }

    // Card is not live yet; cash with a $5 tip, then the rider confirms receipt.
    await ctx.http().post(`${url}/payment`).set(p.auth).send({ method: 'card' }).expect(400);
    await ctx.http().post(`${url}/cash-received`).set(tyler.auth).expect(409);
    const paid = await ctx.http().post(`${url}/payment`).set(p.auth).send({ method: 'cash', tipCents: 500 }).expect(200);
    expect(paid.body).toMatchObject({ paymentStatus: 'awaiting_rider', totalCents: 11750 });
    await ctx.http().post(`${url}/payment`).set(p.auth).send({ method: 'cash', tipCents: 900 }).expect(409);
    const closed = await ctx.http().post(`${url}/cash-received`).set(tyler.auth).expect(200);
    expect(closed.body.paymentStatus).toBe('paid');

    // Ratings both ways, once each.
    await ctx.http().post(`${url}/rating`).set(p.auth).send({ score: 4.5, tags: ['smooth', 'loud'], note: 'Loudest pipes in town' }).expect(201);
    await ctx.http().post(`${url}/rating`).set(p.auth).send({ score: 5 }).expect(409);
    await ctx.http().post(`${url}/rating`).set(tyler.auth).send({ score: 4.8, tags: ['punctual'] }).expect(201);
    await ctx.http().post(`${url}/rating`).set(tyler.auth).send({ score: 4.85 }).expect(400);

    const list = await ctx.http().get('/v1/riders').set(p.auth).expect(200);
    expect(list.body[0]).toMatchObject({ rating: 4.5, ratingCount: 1, totalRides: 1 });
    const prof = await ctx.http().get(`/v1/riders/${tyler.userId}`).set(p.auth).expect(200);
    expect(prof.body.reviews[0]).toMatchObject({ name: 'Jordan Blake', score: 4.5, note: 'Loudest pipes in town' });
    const past = await ctx.http().get('/v1/bookings?as=rider&scope=past').set(tyler.auth).expect(200);
    expect(past.body[0]).toMatchObject({ status: 'completed', counterpart: { name: 'Jordan Blake' } });

    // Earnings: $112.50 fare − $11.25 commission + $5 tip = $106.25.
    const e = await ctx.http().get('/v1/rider/earnings?period=today').set(tyler.auth).expect(200);
    expect(e.body).toMatchObject({ grossCents: 11250, commissionCents: 1125, tipCents: 500, netCents: 10625 });
    expect(e.body.trips[0].route).toEqual(['The Garage', 'Redline Gym', 'Chrome Works']);
    expect(e.body.week).toHaveLength(7);
    expect(e.body.week[6].netCents).toBe(10625);
  });
});
