import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, desc, eq, exists, gte, inArray, lte, sql } from 'drizzle-orm';
import { PLATFORM_COMMISSION } from '@tblp/shared';
import { DB, type Db } from '../db/client';
import {
  availabilitySlots,
  bikes,
  bookings,
  ratings,
  riderDocuments,
  riderProfiles,
  users,
} from '../db/schema';

type BikeType = (typeof bikes.$inferSelect)['type'];
type DocKind = (typeof riderDocuments.$inferSelect)['kind'];
export type BikeInput = Omit<typeof bikes.$inferInsert, 'id' | 'riderId' | 'createdAt'>;
export type ProfilePatch = Partial<Pick<typeof riderProfiles.$inferInsert, 'bio' | 'hourlyRateCents' | 'zones' | 'isLive'>>;
export type Slot = { startMinute: number; endMinute: number };
export type Period = 'today' | 'week' | 'month';

/** Average score and count of ratings a user has received, as SQL expressions. */
const ratingAvg = (userId: typeof users.id) =>
  sql<number | null>`(select round(avg(${ratings.score}), 1)::float from ${ratings} where ${ratings.toUserId} = ${userId})`;
const ratingCount = (userId: typeof users.id) =>
  sql<number>`(select count(*)::int from ${ratings} where ${ratings.toUserId} = ${userId})`;
const completedRides = (userId: typeof users.id) =>
  sql<number>`(select count(*)::int from ${bookings} where ${bookings.riderId} = ${userId} and ${bookings.status} = 'completed')`;

@Injectable()
export class RidersService {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Verified riders for the passenger home list, optionally filtered by bike type and a day they're available. */
  async list(f: { bikeType?: BikeType; day?: string; liveOnly?: boolean }) {
    const conds = [eq(riderProfiles.verified, true)];
    if (f.liveOnly) conds.push(eq(riderProfiles.isLive, true));
    if (f.bikeType) {
      conds.push(
        exists(this.db.select().from(bikes).where(and(eq(bikes.riderId, riderProfiles.userId), eq(bikes.type, f.bikeType)))),
      );
    }
    if (f.day) {
      conds.push(
        exists(
          this.db
            .select()
            .from(availabilitySlots)
            .where(and(eq(availabilitySlots.riderId, riderProfiles.userId), eq(availabilitySlots.day, f.day))),
        ),
      );
    }
    const rows = await this.db
      .select({
        id: users.id,
        name: users.name,
        avatarUrl: users.avatarUrl,
        hourlyRateCents: riderProfiles.hourlyRateCents,
        isLive: riderProfiles.isLive,
        rating: ratingAvg(users.id),
        ratingCount: ratingCount(users.id),
        totalRides: completedRides(users.id),
      })
      .from(riderProfiles)
      .innerJoin(users, eq(users.id, riderProfiles.userId))
      .where(and(...conds))
      .orderBy(desc(riderProfiles.isLive), sql`${ratingAvg(users.id)} desc nulls last`, asc(users.name));
    if (!rows.length) return [];
    const bikeRows = await this.db
      .select()
      .from(bikes)
      .where(inArray(bikes.riderId, rows.map((r) => r.id)))
      .orderBy(asc(bikes.createdAt));
    return rows.map((r) => {
      const own = bikeRows.filter((b) => b.riderId === r.id);
      const lead = own.find((b) => !f.bikeType || b.type === f.bikeType) ?? own[0];
      return { ...r, verified: true, bike: lead ? bikeSummary(lead) : null, bikeTypes: [...new Set(own.map((b) => b.type))] };
    });
  }

  /** Full public rider profile: bikes, verified documents, zones, rate and recent reviews. */
  async profile(riderId: string) {
    const [r] = await this.db
      .select({
        id: users.id,
        name: users.name,
        avatarUrl: users.avatarUrl,
        bio: riderProfiles.bio,
        zones: riderProfiles.zones,
        verified: riderProfiles.verified,
        isLive: riderProfiles.isLive,
        hourlyRateCents: riderProfiles.hourlyRateCents,
        memberSince: sql<number>`extract(year from ${riderProfiles.createdAt})::int`,
        rating: ratingAvg(users.id),
        ratingCount: ratingCount(users.id),
        totalRides: completedRides(users.id),
      })
      .from(riderProfiles)
      .innerJoin(users, eq(users.id, riderProfiles.userId))
      .where(eq(riderProfiles.userId, riderId));
    if (!r) throw new NotFoundException('Rider not found');
    const [bikeRows, docs, reviews] = await Promise.all([
      this.db.select().from(bikes).where(eq(bikes.riderId, riderId)).orderBy(asc(bikes.createdAt)),
      this.db
        .select({ kind: riderDocuments.kind })
        .from(riderDocuments)
        .where(and(eq(riderDocuments.riderId, riderId), eq(riderDocuments.status, 'verified'))),
      this.reviews(riderId, 20),
    ]);
    return { ...r, bikes: bikeRows.map(bikeSummary), verifiedDocuments: docs.map((d) => d.kind), reviews };
  }

  async reviews(userId: string, limit: number) {
    return this.db
      .select({
        id: ratings.id,
        name: users.name,
        score: ratings.score,
        tags: ratings.tags,
        note: ratings.note,
        createdAt: ratings.createdAt,
      })
      .from(ratings)
      .innerJoin(users, eq(users.id, ratings.fromUserId))
      .where(eq(ratings.toUserId, userId))
      .orderBy(desc(ratings.createdAt))
      .limit(limit);
  }

  // ---- The signed-in rider's own data ----

  async requireRider(userId: string) {
    const [p] = await this.db.select().from(riderProfiles).where(eq(riderProfiles.userId, userId));
    if (!p) throw new ForbiddenException('Register as a rider first');
    return p;
  }

  async updateProfile(userId: string, patch: ProfilePatch) {
    await this.requireRider(userId);
    const [p] = await this.db.update(riderProfiles).set(patch).where(eq(riderProfiles.userId, userId)).returning();
    return p;
  }

  async myBikes(userId: string) {
    await this.requireRider(userId);
    return this.db.select().from(bikes).where(eq(bikes.riderId, userId)).orderBy(asc(bikes.createdAt));
  }

  async addBike(userId: string, input: BikeInput) {
    await this.requireRider(userId);
    const [b] = await this.db.insert(bikes).values({ ...input, riderId: userId }).returning();
    return b;
  }

  async updateBike(userId: string, bikeId: string, patch: Partial<BikeInput>) {
    const [b] = await this.db
      .update(bikes)
      .set(patch)
      .where(and(eq(bikes.id, bikeId), eq(bikes.riderId, userId)))
      .returning();
    if (!b) throw new NotFoundException('Bike not found');
    return b;
  }

  async removeBike(userId: string, bikeId: string) {
    const [b] = await this.db
      .delete(bikes)
      .where(and(eq(bikes.id, bikeId), eq(bikes.riderId, userId)))
      .returning({ id: bikes.id });
    if (!b) throw new NotFoundException('Bike not found');
  }

  async documents(userId: string) {
    await this.requireRider(userId);
    return this.db.select().from(riderDocuments).where(eq(riderDocuments.riderId, userId)).orderBy(asc(riderDocuments.kind));
  }

  /** Uploading (or re-uploading) a document puts it back in the review queue. */
  async submitDocument(userId: string, kind: DocKind, fileUrl: string) {
    await this.requireRider(userId);
    const set = { fileUrl, status: 'pending' as const, note: null, reviewedAt: null };
    const [d] = await this.db
      .insert(riderDocuments)
      .values({ riderId: userId, kind, ...set })
      .onConflictDoUpdate({ target: [riderDocuments.riderId, riderDocuments.kind], set })
      .returning();
    return d;
  }

  async availability(userId: string, from: string, to: string) {
    await this.requireRider(userId);
    const rows = await this.db
      .select()
      .from(availabilitySlots)
      .where(and(eq(availabilitySlots.riderId, userId), gte(availabilitySlots.day, from), lte(availabilitySlots.day, to)))
      .orderBy(asc(availabilitySlots.day), asc(availabilitySlots.startMinute));
    const days: Record<string, Slot[]> = {};
    for (const r of rows) (days[r.day] ??= []).push({ startMinute: r.startMinute, endMinute: r.endMinute });
    return days;
  }

  /** Replaces one day's slots. An empty list marks the day off. */
  async setDay(userId: string, day: string, slots: Slot[]) {
    await this.requireRider(userId);
    await this.db.transaction(async (tx) => {
      await tx.delete(availabilitySlots).where(and(eq(availabilitySlots.riderId, userId), eq(availabilitySlots.day, day)));
      if (slots.length) await tx.insert(availabilitySlots).values(slots.map((s) => ({ ...s, riderId: userId, day })));
    });
    return { day, slots: [...slots].sort((a, b) => a.startMinute - b.startMinute) };
  }

  /** Completed rides in the period: gross fare, 10% commission, tips and what the rider takes home. */
  async earnings(userId: string, period: Period, now = new Date()) {
    await this.requireRider(userId);
    const since = startOf(period, now);
    const trips = await this.db
      .select({
        id: bookings.id,
        passengerName: users.name,
        completedAt: bookings.completedAt,
        hours: bookings.estimatedHours,
        grossCents: bookings.fareCents,
        commissionCents: bookings.commissionCents,
        tipCents: bookings.tipCents,
        route: sql<string[]>`(select array_agg(s.name order by s.seq) from booking_stops s where s.booking_id = ${bookings.id})`,
      })
      .from(bookings)
      .innerJoin(users, eq(users.id, bookings.passengerId))
      .where(and(eq(bookings.riderId, userId), eq(bookings.status, 'completed'), gte(bookings.completedAt, since)))
      .orderBy(desc(bookings.completedAt));
    const withNet = trips.map((t) => ({ ...t, netCents: t.grossCents - t.commissionCents + t.tipCents }));
    const sum = (k: 'grossCents' | 'commissionCents' | 'tipCents' | 'netCents') => withNet.reduce((a, t) => a + t[k], 0);

    // Net earned on each of the last 7 days, oldest first, for the bar chart.
    const weekStart = new Date(now);
    weekStart.setUTCHours(0, 0, 0, 0);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    const daily = await this.db
      .select({
        day: sql<string>`to_char(${bookings.completedAt} at time zone 'UTC', 'YYYY-MM-DD')`,
        netCents: sql<number>`sum(${bookings.fareCents} - ${bookings.commissionCents} + ${bookings.tipCents})::int`,
      })
      .from(bookings)
      .where(and(eq(bookings.riderId, userId), eq(bookings.status, 'completed'), gte(bookings.completedAt, weekStart)))
      .groupBy(sql`1`);
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart.getTime() + i * 86_400_000).toISOString().slice(0, 10);
      return { day: d, netCents: daily.find((x) => x.day === d)?.netCents ?? 0 };
    });

    return {
      period,
      since,
      commissionRate: PLATFORM_COMMISSION,
      grossCents: sum('grossCents'),
      commissionCents: sum('commissionCents'),
      tipCents: sum('tipCents'),
      netCents: sum('netCents'),
      trips: withNet,
      week,
    };
  }
}

const bikeSummary = (b: typeof bikes.$inferSelect) => ({
  id: b.id,
  brand: b.brand,
  model: b.model,
  year: b.year,
  engine: b.engine,
  color: b.color,
  type: b.type,
  photoUrl: b.photoUrl,
});

/** Start of today, of the last 7 days, or of the last 30 days, in UTC. Rider-local time zones arrive with Step 3. */
function startOf(period: Period, now: Date) {
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  if (period === 'week') d.setUTCDate(d.getUTCDate() - 6);
  if (period === 'month') d.setUTCDate(d.getUTCDate() - 29);
  return d;
}

