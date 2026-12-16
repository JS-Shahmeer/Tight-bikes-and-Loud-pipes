import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser, zod, type AuthUser } from '../common/http';
import { RidersService } from './riders.service';

const day = z.iso.date();
const listQuery = z.object({
  bikeType: z.enum(['sport', 'cruiser', 'standard']).optional(),
  day: day.optional(),
  liveOnly: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

const thisYear = new Date().getFullYear();
const bike = z.object({
  brand: z.string().trim().min(1).max(40),
  model: z.string().trim().min(1).max(60),
  year: z.number().int().min(1950).max(thisYear + 1),
  engine: z.string().trim().min(1).max(20),
  color: z.string().trim().min(1).max(30),
  plate: z.string().trim().min(2).max(12).toUpperCase(),
  type: z.enum(['sport', 'cruiser', 'standard']),
  photoUrl: z.url().nullable().optional(),
});

const profilePatch = z
  .object({
    bio: z.string().trim().max(600),
    hourlyRateCents: z.number().int().min(1000).max(50000),
    zones: z.array(z.string().trim().min(1).max(60)).max(20),
    isLive: z.boolean(),
  })
  .partial();

const docKind = z.enum(['license', 'registration', 'id', 'insurance']);
const doc = z.object({ fileUrl: z.url() });

const slot = z
  .object({ startMinute: z.number().int().min(0).max(1439), endMinute: z.number().int().min(1).max(1440) })
  .refine((s) => s.endMinute > s.startMinute, 'End time must be after start time');
const daySlots = z.object({
  slots: z
    .array(slot)
    .max(12)
    .refine((list) => {
      const sorted = [...list].sort((a, b) => a.startMinute - b.startMinute);
      return sorted.every((s, i) => i === 0 || s.startMinute >= sorted[i - 1].endMinute);
    }, 'Time slots must not overlap'),
});
const range = z.object({ from: day, to: day });
const earnings = z.object({ period: z.enum(['today', 'week', 'month']).default('week') });

/** Passenger side: browse riders. */
@Controller('v1/riders')
export class RidersController {
  constructor(@Inject(RidersService) private readonly riders: RidersService) {}

  @Get()
  list(@Query(zod(listQuery)) q: z.infer<typeof listQuery>) {
    return this.riders.list(q);
  }

  @Get(':id')
  profile(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.riders.profile(id);
  }
}

/** Rider side: the signed-in rider's own profile, garage, documents, availability and earnings. */
@Controller('v1/rider')
export class RiderSelfController {
  constructor(@Inject(RidersService) private readonly riders: RidersService) {}

  @Get('profile')
  async profile(@CurrentUser() u: AuthUser) {
    await this.riders.requireRider(u.id);
    return this.riders.profile(u.id);
  }

  /** Edit bio, rate and zones, or go live / off the road. */
  @Patch('profile')
  updateProfile(@CurrentUser() u: AuthUser, @Body(zod(profilePatch)) b: z.infer<typeof profilePatch>) {
    return this.riders.updateProfile(u.id, b);
  }

  @Get('bikes')
  bikes(@CurrentUser() u: AuthUser) {
    return this.riders.myBikes(u.id);
  }

  @Post('bikes')
  addBike(@CurrentUser() u: AuthUser, @Body(zod(bike)) b: z.infer<typeof bike>) {
    return this.riders.addBike(u.id, b);
  }

  @Patch('bikes/:id')
  updateBike(
    @CurrentUser() u: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(zod(bike.partial())) b: Partial<z.infer<typeof bike>>,
  ) {
    return this.riders.updateBike(u.id, id, b);
  }

  @Delete('bikes/:id')
  @HttpCode(204)
  removeBike(@CurrentUser() u: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.riders.removeBike(u.id, id);
  }

  @Get('documents')
  documents(@CurrentUser() u: AuthUser) {
    return this.riders.documents(u.id);
  }

  /** File storage arrives with verification in Step 4; for now the app sends a URL to the uploaded file. */
  @Put('documents/:kind')
  submitDocument(
    @CurrentUser() u: AuthUser,
    @Param('kind', zod(docKind)) kind: z.infer<typeof docKind>,
    @Body(zod(doc)) b: z.infer<typeof doc>,
  ) {
    return this.riders.submitDocument(u.id, kind, b.fileUrl);
  }

  @Get('availability')
  availability(@CurrentUser() u: AuthUser, @Query(zod(range)) q: z.infer<typeof range>) {
    return this.riders.availability(u.id, q.from, q.to);
  }

  @Put('availability/:day')
  setDay(
    @CurrentUser() u: AuthUser,
    @Param('day', zod(day)) d: string,
    @Body(zod(daySlots)) b: z.infer<typeof daySlots>,
  ) {
    return this.riders.setDay(u.id, d, b.slots);
  }

  @Get('earnings')
  earnings(@CurrentUser() u: AuthUser, @Query(zod(earnings)) q: z.infer<typeof earnings>) {
    return this.riders.earnings(u.id, q.period);
  }
}
