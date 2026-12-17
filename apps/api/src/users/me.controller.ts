import { Body, Controller, Get, Inject, Patch, Post } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser, zod, type AuthUser } from '../common/http';
import { UsersService, toMe } from './users.service';

const patchMe = z
  .object({
    name: z.string().trim().min(1).max(80),
    handle: z
      .string()
      .trim()
      .regex(/^@?[a-z0-9_]{3,24}$/i, '3 to 24 letters, numbers or underscores')
      .transform((h) => '@' + h.replace(/^@/, '').toLowerCase()),
    avatarUrl: z.url().nullable(),
    activeRole: z.enum(['passenger', 'rider']),
  })
  .partial();

const becomeRider = z.object({
  bio: z.string().trim().max(600).default(''),
  /** Whole cents per hour, $10 to $500. */
  hourlyRateCents: z.number().int().min(1000).max(50000),
  zones: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
});

@Controller('v1/me')
export class MeController {
  constructor(@Inject(UsersService) private readonly users: UsersService) {}

  @Get()
  async me(@CurrentUser() u: AuthUser) {
    return toMe(await this.users.get(u.id));
  }

  /** Edit profile, or switch between passenger and rider mode. */
  @Patch()
  async patch(@CurrentUser() u: AuthUser, @Body(zod(patchMe)) b: z.infer<typeof patchMe>) {
    return toMe(await this.users.update(u.id, b));
  }

  @Post('rider')
  async becomeRider(@CurrentUser() u: AuthUser, @Body(zod(becomeRider)) b: z.infer<typeof becomeRider>) {
    return toMe(await this.users.becomeRider(u.id, b));
  }
}
