import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DB, type Db } from '../db/client';
import { authIdentities, users, type User } from '../db/schema';
import { OTP_PROVIDER, type OtpProvider } from './otp.provider';
import { SOCIAL_VERIFIER, type SocialIdentity, type SocialVerifier } from './social.verifier';
import { TokensService, type TokenPair } from './tokens.service';

type Provider = 'phone' | 'google' | 'apple';
export type SignInResult = TokenPair & { user: User; isNewUser: boolean };

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(TokensService) private readonly tokens: TokensService,
    @Inject(OTP_PROVIDER) private readonly otp: OtpProvider,
    @Inject(SOCIAL_VERIFIER) private readonly social: SocialVerifier,
  ) {}

  startPhone(phone: string) {
    return this.otp.start(phone);
  }

  async verifyPhone(phone: string, code: string): Promise<SignInResult> {
    if (!(await this.otp.check(phone, code))) throw new UnauthorizedException('Wrong or expired code');
    return this.signIn('phone', phone, { phone });
  }

  async google(idToken: string) {
    const id = await this.social.google(idToken);
    return this.signIn('google', id.subject, profileOf(id));
  }

  /** Apple sends the name only on the very first sign-in, so the app forwards it. */
  async apple(identityToken: string, name?: string) {
    const id = await this.social.apple(identityToken);
    return this.signIn('apple', id.subject, profileOf({ ...id, name: name ?? id.name }));
  }

  /** Finds the user behind this identity, or creates one on first sign-in. */
  private signIn(provider: Provider, subject: string, profile: Partial<User>): Promise<SignInResult> {
    return this.db.transaction(async (tx) => {
      const [found] = await tx
        .select({ user: users })
        .from(authIdentities)
        .innerJoin(users, eq(users.id, authIdentities.userId))
        .where(and(eq(authIdentities.provider, provider), eq(authIdentities.subject, subject)));
      let user = found?.user;
      const isNewUser = !user;
      if (!user) {
        if (profile.email) {
          const [taken] = await tx.select({ id: users.id }).from(users).where(eq(users.email, profile.email));
          if (taken) profile = { ...profile, email: undefined };
        }
        [user] = await tx.insert(users).values(profile).returning();
        await tx.insert(authIdentities).values({ userId: user.id, provider, subject });
      }
      const tokens = await this.tokens.issue(user.id, tx);
      return { ...tokens, user, isNewUser };
    });
  }
}

/** Only an email no other account uses is copied over, so sign-in never fails on a duplicate. */
function profileOf(id: SocialIdentity): Partial<User> {
  return { name: id.name ?? '', email: id.email ? id.email.toLowerCase() : undefined };
}
