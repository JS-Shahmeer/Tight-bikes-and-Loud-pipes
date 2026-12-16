import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, desc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { randomUUID } from 'node:crypto';
import { commissionCents, fareCents } from '@tblp/shared';
import { CONFIG, type Config } from '../config';
import { DB, type Db, type Tx } from '../db/client';
import { bikes, bookingStops, bookings, ratings, riderProfiles, users, type Booking } from '../db/schema';

export type StopInput = { name: string; address: string; lat: number; lng: number };
export type CreateBooking = {
  requests: { riderId: string; bikeId?: string }[];
  type: 'asap' | 'scheduled';
  scheduledAt?: Date;
  estimatedHours: number;
  stops: StopInput[];
};
export type Side = 'passenger' | 'rider';
export type Scope = 'requests' | 'upcoming' | 'past';

const SCOPES: Record<Scope, Booking['status'][]> = {
  requests: ['requested'],
  upcoming: ['accepted', 'in_progress'],
  past: ['completed', 'cancelled', 'declined', 'expired'],
};
const ACTIVE = ['accepted', 'in_progress', 'completed'] as const;

/**
 * Booking lifecycle:
 * requested → accepted → in_progress → completed, with declined / expired / cancelled as exits.
 * Every transition is a conditional UPDATE on the current status, so two taps racing can't both win.
 */
@Injectable()
export class BookingsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** Sends the same route to one or more riders. The first rider to accept gets the ride. */
  async create(passengerId: string, input: CreateBooking, now = new Date()) {
    const riderIds = input.requests.map((r) => r.riderId);
    if (new Set(riderIds).size !== riderIds.length) throw new BadRequestException('Each rider can be asked once');
    if (riderIds.includes(passengerId)) throw new BadRequestException("You can't book yourself");
    if (input.type === 'scheduled') {
      if (!input.scheduledAt || input.scheduledAt.getTime() < now.getTime() + 15 * 60_000) {
        throw new BadRequestException('Schedule the ride at least 15 minutes ahead');
      }
    }

    const profiles = await this.db.select().from(riderProfiles).where(inArray(riderProfiles.userId, riderIds));
    for (const id of riderIds) {
      const p = profiles.find((x) => x.userId === id);
      if (!p) throw new NotFoundException('Rider not found');
      if (!p.verified) throw new BadRequestException('That rider is not verified yet');
    }
    const bikeIds = input.requests.flatMap((r) => (r.bikeId ? [r.bikeId] : []));
    const bikeRows = bikeIds.length ? await this.db.select().from(bikes).where(inArray(bikes.id, bikeIds)) : [];
    for (const r of input.requests) {
      if (r.bikeId && bikeRows.find((b) => b.id === r.bikeId)?.riderId !== r.riderId) {
        throw new BadRequestException("That bike isn't one of the rider's");
      }
    }

    const window =
      input.type === 'asap'
        ? this.config.ASAP_RESPONSE_MINUTES * 60_000
        : Math.min(24 * 3_600_000, input.scheduledAt!.getTime() - now.getTime());
    const expiresAt = new Date(now.getTime() + window);
    const requestGroupId = randomUUID();
    const last = input.stops.length - 1;

    const ids = await this.db.transaction(async (tx) => {
      const out: string[] = [];
      for (const r of input.requests) {
        const rate = profiles.find((p) => p.userId === r.riderId)!.hourlyRateCents;
        const fare = fareCents(rate, input.estimatedHours);
        const [b] = await tx
          .insert(bookings)
          .values({
            requestGroupId,
            passengerId,
            riderId: r.riderId,
            bikeId: r.bikeId ?? null,
            type: input.type,
            scheduledAt: input.type === 'scheduled' ? input.scheduledAt : null,
            estimatedHours: input.estimatedHours,
            hourlyRateCents: rate,
            fareCents: fare,
            commissionCents: commissionCents(fare),
            expiresAt,
          })
          .returning({ id: bookings.id });
        await tx.insert(bookingStops).values(
          input.stops.map((s, seq) => ({
            ...s,
            bookingId: b.id,
            seq,
            role: seq === 0 ? ('pickup' as const) : seq === last ? ('dropoff' as const) : ('stop' as const),
          })),
        );
        out.push(b.id);
      }
      return out;
    });
    return { requestGroupId, expiresAt, bookings: await Promise.all(ids.map((id) => this.get(passengerId, id))) };
  }

  /** Requests nobody answered in time become expired. Run before reads and transitions. */
  async expireStale(tx: Tx = this.db) {
    await tx
      .update(bookings)
      .set({ status: 'expired' })
      .where(and(eq(bookings.status, 'requested'), lt(bookings.expiresAt, new Date())));
  }

  async list(userId: string, side: Side, scope: Scope) {
    await this.expireStale();
    const other = alias(users, 'other');
    const mine = side === 'passenger' ? bookings.passengerId : bookings.riderId;
    const theirs = side === 'passenger' ? bookings.riderId : bookings.passengerId;
    const rows = await this.db
      .select({
        booking: bookings,
        other: { id: other.id, name: other.name, avatarUrl: other.avatarUrl },
        route: sql<string[]>`(select array_agg(s.name order by s.seq) from booking_stops s where s.booking_id = ${bookings.id})`,
      })
      .from(bookings)
      .innerJoin(other, eq(other.id, theirs))
      .where(and(eq(mine, userId), inArray(bookings.status, SCOPES[scope])))
      .orderBy(scope === 'past' ? desc(bookings.createdAt) : asc(sql`coalesce(${bookings.scheduledAt}, ${bookings.createdAt})`))
      .limit(100);
    return rows.map((r) => ({ ...summary(r.booking), counterpart: r.other, route: r.route }));
  }

  async get(userId: string, bookingId: string) {
    await this.expireStale();
    const b = await this.load(this.db, bookingId);
    const side = sideOf(b, userId);
    const [stops, passenger, rider, bike, myRating] = await Promise.all([
      this.db.select().from(bookingStops).where(eq(bookingStops.bookingId, b.id)).orderBy(asc(bookingStops.seq)),
      this.person(b.passengerId),
      this.person(b.riderId),
      b.bikeId ? this.db.select().from(bikes).where(eq(bikes.id, b.bikeId)).then((r) => r[0] ?? null) : null,
      this.db
        .select({ score: ratings.score, tags: ratings.tags, note: ratings.note })
        .from(ratings)
        .where(and(eq(ratings.bookingId, b.id), eq(ratings.fromUserId, userId)))
        .then((r) => r[0] ?? null),
    ]);
    return {
      ...summary(b),
      viewerSide: side,
      passenger,
      rider,
      bike: bike && { id: bike.id, brand: bike.brand, model: bike.model, engine: bike.engine, color: bike.color, plate: bike.plate },
      stops: stops.map((s) => ({
        seq: s.seq,
        role: s.role,
        name: s.name,
        address: s.address,
        lat: s.lat,
        lng: s.lng,
        riderConfirmedAt: s.riderConfirmedAt,
        passengerConfirmedAt: s.passengerConfirmedAt,
      })),
      myRating,
    };
  }

  /** Rider takes the ride. Any other riders asked in the same request are released. */
  async accept(riderId: string, bookingId: string) {
    await this.db.transaction(async (tx) => {
      await this.expireStale(tx);
      const b = await this.load(tx, bookingId);
      sideOf(b, riderId);
      if (b.riderId !== riderId) throw new ForbiddenException('Only the requested rider can accept');
      // Lock the whole request group so two riders accepting at once can't both get it.
      const group = await tx.select().from(bookings).where(eq(bookings.requestGroupId, b.requestGroupId)).for('update');
      if (group.some((g) => g.id !== b.id && (ACTIVE as readonly string[]).includes(g.status))) {
        throw new ConflictException('Another rider already took this ride');
      }
      await this.transition(tx, b.id, 'requested', { status: 'accepted', acceptedAt: new Date() }, 'This request is no longer open');
      await tx
        .update(bookings)
        .set({ status: 'cancelled' })
        .where(and(eq(bookings.requestGroupId, b.requestGroupId), ne(bookings.id, b.id), eq(bookings.status, 'requested')));
    });
    return this.get(riderId, bookingId);
  }

  async decline(riderId: string, bookingId: string) {
    const b = await this.participant(riderId, bookingId);
    if (b.riderId !== riderId) throw new ForbiddenException('Only the requested rider can decline');
    await this.transition(this.db, b.id, 'requested', { status: 'declined' }, 'This request is no longer open');
    return this.get(riderId, bookingId);
  }

  /** Either side can cancel before the ride starts. A passenger cancelling a request withdraws it from every rider asked. */
  async cancel(userId: string, bookingId: string) {
    const b = await this.load(this.db, bookingId);
    const side = sideOf(b, userId);
    if (b.status !== 'requested' && b.status !== 'accepted') throw new ConflictException('This ride can no longer be cancelled');
    const where =
      side === 'passenger' && b.status === 'requested'
        ? and(eq(bookings.requestGroupId, b.requestGroupId), eq(bookings.status, 'requested'))
        : and(eq(bookings.id, b.id), eq(bookings.status, b.status));
    const done = await this.db.update(bookings).set({ status: 'cancelled' }).where(where).returning({ id: bookings.id });
    if (!done.length) throw new ConflictException('This ride can no longer be cancelled');
    return this.get(userId, bookingId);
  }

  async start(riderId: string, bookingId: string) {
    const b = await this.participant(riderId, bookingId);
    if (b.riderId !== riderId) throw new ForbiddenException('Only the rider can start the ride');
    await this.transition(this.db, b.id, 'accepted', { status: 'in_progress', startedAt: new Date() }, 'Only an accepted ride can start');
    return this.get(riderId, bookingId);
  }

  /**
   * One side confirms reaching the current stop. Once both have, the ride moves to the next stop;
   * both confirming the drop-off completes the ride.
   */
  async confirmStop(userId: string, bookingId: string, seq: number) {
    await this.db.transaction(async (tx) => {
      const [b] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update');
      if (!b) throw new NotFoundException('Booking not found');
      const side = sideOf(b, userId);
      if (b.status !== 'in_progress') throw new ConflictException('The ride is not in progress');
      if (seq !== b.currentStop) throw new ConflictException(`Confirm stop ${b.currentStop} first`);
      const col = side === 'rider' ? { riderConfirmedAt: new Date() } : { passengerConfirmedAt: new Date() };
      const [stop] = await tx
        .update(bookingStops)
        .set(col)
        .where(and(eq(bookingStops.bookingId, b.id), eq(bookingStops.seq, seq)))
        .returning();
      if (!stop.riderConfirmedAt || !stop.passengerConfirmedAt) return;
      const [{ count }] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(bookingStops)
        .where(eq(bookingStops.bookingId, b.id));
      const next = seq === count - 1 ? { status: 'completed' as const, completedAt: new Date() } : { currentStop: seq + 1 };
      await tx.update(bookings).set(next).where(eq(bookings.id, b.id));
    });
    return this.get(userId, bookingId);
  }

  /** Passenger settles up after the ride: picks cash or card and adds an optional tip. */
  async pay(passengerId: string, bookingId: string, method: 'cash' | 'card', tipCents: number) {
    const b = await this.participant(passengerId, bookingId);
    if (b.passengerId !== passengerId) throw new ForbiddenException('Only the passenger pays');
    if (b.status !== 'completed') throw new ConflictException('Pay once the ride is complete');
    if (b.paymentStatus !== 'unpaid') throw new ConflictException('This ride is already being paid');
    if (method === 'card') throw new BadRequestException('Card payments arrive with Stripe in Step 4. Choose cash for now.');
    await this.db
      .update(bookings)
      .set({ paymentMethod: method, tipCents, paymentStatus: 'awaiting_rider' })
      .where(and(eq(bookings.id, b.id), eq(bookings.paymentStatus, 'unpaid')));
    return this.get(passengerId, bookingId);
  }

  /** Rider confirms the cash was handed over, which closes the trip. */
  async cashReceived(riderId: string, bookingId: string) {
    const b = await this.participant(riderId, bookingId);
    if (b.riderId !== riderId) throw new ForbiddenException('Only the rider confirms cash');
    const done = await this.db
      .update(bookings)
      .set({ paymentStatus: 'paid' })
      .where(and(eq(bookings.id, b.id), eq(bookings.paymentStatus, 'awaiting_rider'), eq(bookings.paymentMethod, 'cash')))
      .returning({ id: bookings.id });
    if (!done.length) throw new ConflictException('No cash payment is waiting for confirmation');
    return this.get(riderId, bookingId);
  }

  /** Each side rates the other once, after the ride. */
  async rate(userId: string, bookingId: string, r: { score: number; tags: string[]; note?: string }) {
    const b = await this.load(this.db, bookingId);
    const side = sideOf(b, userId);
    if (b.status !== 'completed') throw new ConflictException('Rate once the ride is complete');
    const toUserId = side === 'passenger' ? b.riderId : b.passengerId;
    const [row] = await this.db
      .insert(ratings)
      .values({ bookingId: b.id, fromUserId: userId, toUserId, ...r })
      .onConflictDoNothing()
      .returning();
    if (!row) throw new ConflictException('You already rated this ride');
    return { score: row.score, tags: row.tags, note: row.note };
  }

  /** Loads a booking the user takes part in. Anyone else gets a 404, so ids can't be probed. */
  async participant(userId: string, bookingId: string) {
    const b = await this.load(this.db, bookingId);
    if (b.passengerId !== userId && b.riderId !== userId) throw new NotFoundException('Booking not found');
    return b;
  }

  private async load(tx: Tx, id: string) {
    const [b] = await tx.select().from(bookings).where(eq(bookings.id, id));
    if (!b) throw new NotFoundException('Booking not found');
    return b;
  }

  private async transition(tx: Tx, id: string, from: Booking['status'], set: Partial<Booking>, message: string) {
    const done = await tx
      .update(bookings)
      .set(set)
      .where(and(eq(bookings.id, id), eq(bookings.status, from)))
      .returning({ id: bookings.id });
    if (!done.length) throw new ConflictException(message);
  }

  private async person(id: string) {
    const [p] = await this.db
      .select({
        id: users.id,
        name: users.name,
        avatarUrl: users.avatarUrl,
        phone: users.phone,
        rating: sql<number | null>`(select round(avg(${ratings.score}), 1)::float from ${ratings} where ${ratings.toUserId} = ${users.id})`,
      })
      .from(users)
      .where(eq(users.id, id));
    return p;
  }
}

function sideOf(b: Booking, userId: string): Side {
  if (b.passengerId === userId) return 'passenger';
  if (b.riderId === userId) return 'rider';
  throw new NotFoundException('Booking not found');
}

const summary = (b: Booking) => ({
  id: b.id,
  requestGroupId: b.requestGroupId,
  status: b.status,
  type: b.type,
  scheduledAt: b.scheduledAt,
  expiresAt: b.expiresAt,
  estimatedHours: b.estimatedHours,
  hourlyRateCents: b.hourlyRateCents,
  fareCents: b.fareCents,
  commissionCents: b.commissionCents,
  riderNetCents: b.fareCents - b.commissionCents + b.tipCents,
  tipCents: b.tipCents,
  totalCents: b.fareCents + b.tipCents,
  currentStop: b.currentStop,
  paymentMethod: b.paymentMethod,
  paymentStatus: b.paymentStatus,
  createdAt: b.createdAt,
  acceptedAt: b.acceptedAt,
  startedAt: b.startedAt,
  completedAt: b.completedAt,
});

