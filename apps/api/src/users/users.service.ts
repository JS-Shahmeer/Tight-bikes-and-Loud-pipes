import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DB, type Db } from '../db/client';
import { riderProfiles, users, type User } from '../db/schema';

export const toMe = (u: User) => ({
  id: u.id,
  name: u.name,
  handle: u.handle,
  phone: u.phone,
  email: u.email,
  avatarUrl: u.avatarUrl,
  isRider: u.isRider,
  activeRole: u.activeRole,
  createdAt: u.createdAt,
});

export type MePatch = Partial<Pick<User, 'name' | 'handle' | 'avatarUrl' | 'activeRole'>>;
export type BecomeRider = { bio: string; hourlyRateCents: number; zones: string[] };

@Injectable()
export class UsersService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async get(id: string): Promise<User> {
    const [u] = await this.db.select().from(users).where(eq(users.id, id));
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async update(id: string, patch: MePatch): Promise<User> {
    if (patch.activeRole === 'rider' && !(await this.get(id)).isRider) {
      throw new BadRequestException('Register as a rider before switching to rider mode');
    }
    try {
      const [u] = await this.db.update(users).set(patch).where(eq(users.id, id)).returning();
      return u;
    } catch (e) {
      if (isUniqueViolation(e)) throw new ConflictException('That handle is taken');
      throw e;
    }
  }

  /** Creates the rider profile and switches the user into rider mode. Verification happens later. */
  async becomeRider(id: string, input: BecomeRider): Promise<User> {
    return this.db.transaction(async (tx) => {
      await tx
        .insert(riderProfiles)
        .values({ userId: id, ...input })
        .onConflictDoUpdate({ target: riderProfiles.userId, set: input });
      const [u] = await tx.update(users).set({ isRider: true, activeRole: 'rider' }).where(eq(users.id, id)).returning();
      return u;
    });
  }
}

export const isUniqueViolation = (e: unknown) => {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === '23505' || err?.cause?.code === '23505';
};
