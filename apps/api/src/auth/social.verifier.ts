import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { CONFIG, type Config } from '../config';

export type SocialIdentity = { subject: string; email?: string; name?: string };

/** Checks Google and Apple ID tokens sent up by the app after native sign-in. */
export interface SocialVerifier {
  google(idToken: string): Promise<SocialIdentity>;
  apple(identityToken: string): Promise<SocialIdentity>;
}

export const SOCIAL_VERIFIER = Symbol('SOCIAL_VERIFIER');

const APPLE_ISSUER = 'https://appleid.apple.com';

@Injectable()
export class RealSocialVerifier implements SocialVerifier {
  private readonly googleClient = new OAuth2Client();
  private readonly appleKeys = createRemoteJWKSet(new URL(`${APPLE_ISSUER}/auth/keys`));

  constructor(@Inject(CONFIG) private readonly config: Config) {}

  async google(idToken: string): Promise<SocialIdentity> {
    if (!this.config.GOOGLE_CLIENT_IDS.length) throw new UnauthorizedException('Google sign-in is not configured');
    try {
      const ticket = await this.googleClient.verifyIdToken({ idToken, audience: this.config.GOOGLE_CLIENT_IDS });
      const p = ticket.getPayload();
      if (!p?.sub) throw new Error('no subject');
      return { subject: p.sub, email: p.email_verified ? p.email : undefined, name: p.name };
    } catch {
      throw new UnauthorizedException('Invalid Google sign-in');
    }
  }

  async apple(identityToken: string): Promise<SocialIdentity> {
    if (!this.config.APPLE_BUNDLE_IDS.length) throw new UnauthorizedException('Apple sign-in is not configured');
    try {
      const { payload } = await jwtVerify(identityToken, this.appleKeys, {
        issuer: APPLE_ISSUER,
        audience: this.config.APPLE_BUNDLE_IDS,
      });
      if (!payload.sub) throw new Error('no subject');
      const email = typeof payload.email === 'string' ? payload.email : undefined;
      return { subject: payload.sub, email };
    } catch {
      throw new UnauthorizedException('Invalid Apple sign-in');
    }
  }
}
