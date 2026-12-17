/**
 * Database schema. Money is stored in whole cents, times as timestamptz, map positions as lat/lng.
 * Change it here, then run `npm run db:generate -w api` to write a migration.
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

const id = () => uuid('id').primaryKey().defaultRandom();
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const ts = (name: string) => timestamp(name, { withTimezone: true });

export const roleEnum = pgEnum('role', ['passenger', 'rider']);
export const authProviderEnum = pgEnum('auth_provider', ['phone', 'google', 'apple']);
export const bikeTypeEnum = pgEnum('bike_type', ['sport', 'cruiser', 'standard']);
export const docKindEnum = pgEnum('doc_kind', ['license', 'registration', 'id', 'insurance']);
export const docStatusEnum = pgEnum('doc_status', ['pending', 'verified', 'rejected']);
export const rideTypeEnum = pgEnum('ride_type', ['asap', 'scheduled']);
export const bookingStatusEnum = pgEnum('booking_status', [
  'requested',
  'accepted',
  'declined',
  'expired',
  'cancelled',
  'in_progress',
  'completed',
]);
export const stopRoleEnum = pgEnum('stop_role', ['pickup', 'stop', 'dropoff']);
export const paymentMethodEnum = pgEnum('payment_method', ['cash', 'card']);
export const paymentStatusEnum = pgEnum('payment_status', ['unpaid', 'awaiting_rider', 'paid']);

/** Everyone is a passenger; `isRider` unlocks rider mode once they register as one. */
export const users = pgTable('users', {
  id: id(),
  phone: text('phone').unique(),
  email: text('email').unique(),
  name: text('name').notNull().default(''),
  handle: text('handle').unique(),
  avatarUrl: text('avatar_url'),
  isRider: boolean('is_rider').notNull().default(false),
  activeRole: roleEnum('active_role').notNull().default('passenger'),
  createdAt: createdAt(),
});

/** How a user signs in: their phone number, or a Google / Apple account id. */
export const authIdentities = pgTable(
  'auth_identities',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: authProviderEnum('provider').notNull(),
    subject: text('subject').notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('auth_identities_provider_subject').on(t.provider, t.subject)],
);

/** Refresh tokens, stored as SHA-256 hashes. Rotated on every refresh. */
export const sessions = pgTable(
  'sessions',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: ts('expires_at').notNull(),
    revokedAt: ts('revoked_at'),
    createdAt: createdAt(),
  },
  (t) => [index('sessions_user').on(t.userId)],
);

/** Codes for the development SMS provider only; Twilio Verify keeps its own in production. */
export const devOtpCodes = pgTable('dev_otp_codes', {
  phone: text('phone').primaryKey(),
  codeHash: text('code_hash').notNull(),
  attempts: smallint('attempts').notNull().default(0),
  expiresAt: ts('expires_at').notNull(),
});

export const riderProfiles = pgTable('rider_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  bio: text('bio').notNull().default(''),
  hourlyRateCents: integer('hourly_rate_cents').notNull(),
  zones: text('zones')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  /** Set by an admin once licence, registration and ID are verified (admin panel arrives in Step 4). */
  verified: boolean('verified').notNull().default(false),
  isLive: boolean('is_live').notNull().default(false),
  createdAt: createdAt(),
});

export const bikes = pgTable(
  'bikes',
  {
    id: id(),
    riderId: uuid('rider_id')
      .notNull()
      .references(() => riderProfiles.userId, { onDelete: 'cascade' }),
    brand: text('brand').notNull(),
    model: text('model').notNull(),
    year: smallint('year').notNull(),
    engine: text('engine').notNull(),
    color: text('color').notNull(),
    plate: text('plate').notNull(),
    type: bikeTypeEnum('type').notNull(),
    photoUrl: text('photo_url'),
    createdAt: createdAt(),
  },
  (t) => [index('bikes_rider').on(t.riderId)],
);

export const riderDocuments = pgTable(
  'rider_documents',
  {
    id: id(),
    riderId: uuid('rider_id')
      .notNull()
      .references(() => riderProfiles.userId, { onDelete: 'cascade' }),
    kind: docKindEnum('kind').notNull(),
    status: docStatusEnum('status').notNull().default('pending'),
    fileUrl: text('file_url').notNull(),
    note: text('note'),
    reviewedAt: ts('reviewed_at'),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('rider_documents_rider_kind').on(t.riderId, t.kind)],
);

/** One row per time window a rider is available. Minutes from midnight in the rider's local day. */
export const availabilitySlots = pgTable(
  'availability_slots',
  {
    id: id(),
    riderId: uuid('rider_id')
      .notNull()
      .references(() => riderProfiles.userId, { onDelete: 'cascade' }),
    day: date('day').notNull(),
    startMinute: smallint('start_minute').notNull(),
    endMinute: smallint('end_minute').notNull(),
  },
  (t) => [index('availability_rider_day').on(t.riderId, t.day)],
);

/**
 * A ride request to one rider. A passenger can ask several riders at once: those bookings share
 * `requestGroupId`, and the first one accepted cancels the rest.
 */
export const bookings = pgTable(
  'bookings',
  {
    id: id(),
    requestGroupId: uuid('request_group_id').notNull(),
    passengerId: uuid('passenger_id')
      .notNull()
      .references(() => users.id),
    riderId: uuid('rider_id')
      .notNull()
      .references(() => riderProfiles.userId),
    bikeId: uuid('bike_id').references(() => bikes.id, { onDelete: 'set null' }),
    type: rideTypeEnum('type').notNull(),
    scheduledAt: ts('scheduled_at'),
    estimatedHours: numeric('estimated_hours', { precision: 4, scale: 2, mode: 'number' }).notNull(),
    hourlyRateCents: integer('hourly_rate_cents').notNull(),
    fareCents: integer('fare_cents').notNull(),
    commissionCents: integer('commission_cents').notNull(),
    tipCents: integer('tip_cents').notNull().default(0),
    status: bookingStatusEnum('status').notNull().default('requested'),
    expiresAt: ts('expires_at').notNull(),
    currentStop: smallint('current_stop').notNull().default(0),
    paymentMethod: paymentMethodEnum('payment_method'),
    paymentStatus: paymentStatusEnum('payment_status').notNull().default('unpaid'),
    acceptedAt: ts('accepted_at'),
    startedAt: ts('started_at'),
    completedAt: ts('completed_at'),
    createdAt: createdAt(),
  },
  (t) => [
    index('bookings_passenger').on(t.passengerId, t.createdAt),
    index('bookings_rider').on(t.riderId, t.status),
    index('bookings_group').on(t.requestGroupId),
  ],
);

/** Route of a booking: pickup, any stops, drop-off. Each stop is reached once both sides confirm. */
export const bookingStops = pgTable(
  'booking_stops',
  {
    id: id(),
    bookingId: uuid('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    seq: smallint('seq').notNull(),
    role: stopRoleEnum('role').notNull(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    lat: doublePrecision('lat').notNull(),
    lng: doublePrecision('lng').notNull(),
    riderConfirmedAt: ts('rider_confirmed_at'),
    passengerConfirmedAt: ts('passenger_confirmed_at'),
  },
  (t) => [uniqueIndex('booking_stops_booking_seq').on(t.bookingId, t.seq)],
);

/** Both directions: passenger rates rider and rider rates passenger, once per booking each. */
export const ratings = pgTable(
  'ratings',
  {
    id: id(),
    bookingId: uuid('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    fromUserId: uuid('from_user_id')
      .notNull()
      .references(() => users.id),
    toUserId: uuid('to_user_id')
      .notNull()
      .references(() => users.id),
    score: numeric('score', { precision: 2, scale: 1, mode: 'number' }).notNull(),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    note: text('note'),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('ratings_booking_from').on(t.bookingId, t.fromUserId), index('ratings_to').on(t.toUserId)],
);

/** Chat between the passenger and the rider of one booking. */
export const messages = pgTable(
  'messages',
  {
    id: id(),
    bookingId: uuid('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id),
    body: text('body').notNull(),
    readAt: ts('read_at'),
    createdAt: createdAt(),
  },
  (t) => [index('messages_booking').on(t.bookingId, t.createdAt)],
);

export type User = typeof users.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type BookingStop = typeof bookingStops.$inferSelect;
