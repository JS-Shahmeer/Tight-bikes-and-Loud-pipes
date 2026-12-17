import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { SignJWT, jwtVerify } from 'jose';
import { createHash, randomBytes } from 'node:crypto';
import { CONFIG, type Config } from '../config';
import { DB, type Db, type Tx } from '../db/client';
import { sessions } from '../db/schema';

export type TokenPair = { accessToken: string; refreshToken: string; expiresIn: number };

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** Short-lived JWT access tokens plus long-lived, rotating, revocable refresh tokens. */
@Injectable()
export class TokensService {
  private readonly key: Uint8Array;

  constructor(
    @Inject(CONFIG) private readonly config: Config,
    @Inject(DB) private readonly db: Db,
  ) {
    this.key = new TextEncoder().encode(config.JWT_SECRET);
  }

  async issue(userId: string, tx: Tx = this.db): Promise<TokenPair> {
    const expiresIn = this.config.ACCESS_TOKEN_MINUTES * 60;
    const accessToken = await new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(userId)
      .setIssuedAt()
      .setExpirationTime(`${expiresIn}s`)
      .setAudience('tblp-app')
      .sign(this.key);
    const refreshToken = randomBytes(32).toString('base64url');
    await tx.insert(sessions).values({
      userId,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + this.config.REFRESH_TOKEN_DAYS * 86_400_000),
    });
    return { accessToken, refreshToken, expiresIn };
  }

  async verifyAccess(token: string): Promise<string> {
    try {
      const { payload } = await jwtVerify(token, this.key, { audience: 'tblp-app', algorithms: ['HS256'] });
      if (!payload.sub) throw new Error('no subject');
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  /** Swaps a refresh token for a new pair; the old one stops working. */
  async rotate(refreshToken: string): Promise<TokenPair> {
    return this.db.transaction(async (tx) => {
      const [row] = await tx
        .update(sessions)
        .set({ revokedAt: new Date() })
        .where(
          and(eq(sessions.tokenHash, sha256(refreshToken)), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date())),
        )
        .returning({ userId: sessions.userId });
      if (!row) throw new UnauthorizedException('Invalid or expired refresh token');
      return this.issue(row.userId, tx);
    });
  }

  async revoke(refreshToken: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.tokenHash, sha256(refreshToken)), isNull(sessions.revokedAt)));
  }
}
