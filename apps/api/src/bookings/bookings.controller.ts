import { Body, Controller, Get, HttpCode, Inject, Param, ParseIntPipe, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser, zod, type AuthUser } from '../common/http';
import { BookingsService } from './bookings.service';

const stop = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(200),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const create = z
  .object({
    /** Up to 5 riders asked at once; the first to accept gets the ride. */
    requests: z
      .array(z.object({ riderId: z.uuid(), bikeId: z.uuid().optional() }))
      .min(1)
      .max(5),
    type: z.enum(['asap', 'scheduled']),
    scheduledAt: z.coerce.date().optional(),
    /** Hours booked, in quarter hours from 0.5 to 12. */
    estimatedHours: z
      .number()
      .min(0.5)
      .max(12)
      .refine((h) => Number.isInteger(h * 4), 'Use quarter hours'),
    /** Pickup, up to 4 stops, drop-off. */
    stops: z.array(stop).min(2).max(6),
  })
  .refine((b) => b.type === 'asap' || b.scheduledAt, { message: 'Pick a date and time', path: ['scheduledAt'] });

const listQuery = z.object({
  as: z.enum(['passenger', 'rider']).default('passenger'),
  scope: z.enum(['requests', 'upcoming', 'past']).default('upcoming'),
});

const pay = z.object({
  method: z.enum(['cash', 'card']),
  /** Tip in cents, up to $200. */
  tipCents: z.number().int().min(0).max(20000).default(0),
});

const rate = z.object({
  score: z
    .number()
    .min(1)
    .max(5)
    .refine((s) => Number.isInteger(s * 10), 'One decimal place'),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  note: z.string().trim().max(500).optional(),
});

const uuid = new ParseUUIDPipe();

@Controller('v1/bookings')
export class BookingsController {
  constructor(@Inject(BookingsService) private readonly bookings: BookingsService) {}

  @Post()
  create(@CurrentUser() u: AuthUser, @Body(zod(create)) b: z.infer<typeof create>) {
    return this.bookings.create(u.id, b);
  }

  /** `as=passenger|rider`, `scope=requests|upcoming|past`. */
  @Get()
  list(@CurrentUser() u: AuthUser, @Query(zod(listQuery)) q: z.infer<typeof listQuery>) {
    return this.bookings.list(u.id, q.as, q.scope);
  }

  @Get(':id')
  get(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string) {
    return this.bookings.get(u.id, id);
  }

  @Post(':id/accept')
  @HttpCode(200)
  accept(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string) {
    return this.bookings.accept(u.id, id);
  }

  @Post(':id/decline')
  @HttpCode(200)
  decline(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string) {
    return this.bookings.decline(u.id, id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string) {
    return this.bookings.cancel(u.id, id);
  }

  @Post(':id/start')
  @HttpCode(200)
  start(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string) {
    return this.bookings.start(u.id, id);
  }

  @Post(':id/stops/:seq/confirm')
  @HttpCode(200)
  confirmStop(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string, @Param('seq', new ParseIntPipe()) seq: number) {
    return this.bookings.confirmStop(u.id, id, seq);
  }

  @Post(':id/payment')
  @HttpCode(200)
  pay(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string, @Body(zod(pay)) b: z.infer<typeof pay>) {
    return this.bookings.pay(u.id, id, b.method, b.tipCents);
  }

  @Post(':id/cash-received')
  @HttpCode(200)
  cashReceived(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string) {
    return this.bookings.cashReceived(u.id, id);
  }

  @Post(':id/rating')
  rate(@CurrentUser() u: AuthUser, @Param('id', uuid) id: string, @Body(zod(rate)) b: z.infer<typeof rate>) {
    return this.bookings.rate(u.id, id, b);
  }
}
