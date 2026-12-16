import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, gt, isNull, ne, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { BookingsService } from '../bookings/bookings.service';
import { DB, type Db } from '../db/client';
import { bookings, messages, users } from '../db/schema';

const OPEN = ['accepted', 'in_progress', 'completed'];

/** Ride chat between a passenger and their rider. Polling for now; WebSocket push arrives in Step 3. */
@Injectable()
export class ChatService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(BookingsService) private readonly bookings: BookingsService,
  ) {}

  /** Messages oldest first; pass `after` (a message time) to fetch only newer ones. Marks the other side's as read. */
  async messages(userId: string, bookingId: string, after?: Date) {
    await this.bookings.participant(userId, bookingId);
    const rows = await this.db
      .select()
      .from(messages)
      .where(and(eq(messages.bookingId, bookingId), after ? gt(messages.createdAt, after) : undefined))
      .orderBy(asc(messages.createdAt))
      .limit(200);
    await this.db
      .update(messages)
      .set({ readAt: new Date() })
      .where(and(eq(messages.bookingId, bookingId), ne(messages.senderId, userId), isNull(messages.readAt)));
    return rows.map((m) => ({ id: m.id, mine: m.senderId === userId, body: m.body, createdAt: m.createdAt, readAt: m.readAt }));
  }

  async send(userId: string, bookingId: string, body: string) {
    const b = await this.bookings.participant(userId, bookingId);
    if (!OPEN.includes(b.status)) throw new ConflictException('Chat opens once the rider accepts');
    const [m] = await this.db.insert(messages).values({ bookingId, senderId: userId, body }).returning();
    return { id: m.id, mine: true, body: m.body, createdAt: m.createdAt, readAt: null };
  }

  /** Chat list: one row per ride with messages, newest first, with the last message and unread count. */
  async threads(userId: string) {
    const other = alias(users, 'other');
    const last = this.db
      .selectDistinctOn([messages.bookingId], {
        bookingId: messages.bookingId,
        body: messages.body,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .orderBy(messages.bookingId, desc(messages.createdAt))
      .as('last');
    const rows = await this.db
      .select({
        bookingId: bookings.id,
        status: bookings.status,
        other: { id: other.id, name: other.name, avatarUrl: other.avatarUrl },
        lastMessage: last.body,
        lastAt: last.createdAt,
        unread: sql<number>`(select count(*)::int from ${messages} m where m.booking_id = ${bookings.id} and m.sender_id <> ${userId} and m.read_at is null)`,
      })
      .from(bookings)
      .innerJoin(last, eq(last.bookingId, bookings.id))
      .innerJoin(other, sql`${other.id} = case when ${bookings.passengerId} = ${userId} then ${bookings.riderId} else ${bookings.passengerId} end`)
      .where(or(eq(bookings.passengerId, userId), eq(bookings.riderId, userId)))
      .orderBy(desc(last.createdAt));
    return rows;
  }
}
