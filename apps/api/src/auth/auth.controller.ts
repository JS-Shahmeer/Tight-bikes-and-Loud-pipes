import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { z } from 'zod';
import { Public, zod } from '../common/http';
import { toMe } from '../users/users.service';
import { AuthService, type SignInResult } from './auth.service';
import { TokensService } from './tokens.service';

/** Launch markets are Australia (+61) and the USA (+1). Numbers must be in E.164 form. */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+(1[2-9]\d{9}|61\d{9})$/, 'Use an Australian (+61) or US (+1) number in international format');

const otpStart = z.object({ phone: phoneSchema });
const otpVerify = z.object({ phone: phoneSchema, code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code') });
const google = z.object({ idToken: z.string().min(10) });
const apple = z.object({ identityToken: z.string().min(10), name: z.string().trim().max(80).optional() });
const refresh = z.object({ refreshToken: z.string().min(10) });

const reply = (r: SignInResult) => ({
  accessToken: r.accessToken,
  refreshToken: r.refreshToken,
  expiresIn: r.expiresIn,
  isNewUser: r.isNewUser,
  user: toMe(r.user),
});

@Public()
@Controller('v1/auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(TokensService) private readonly tokens: TokensService,
  ) {}

  /** Texts a 6-digit code to the phone. */
  @Post('otp/start')
  @HttpCode(202)
  async otpStart(@Body(zod(otpStart)) b: z.infer<typeof otpStart>) {
    const { devCode } = await this.auth.startPhone(b.phone);
    return { sent: true, ...(devCode ? { devCode } : {}) };
  }

  @Post('otp/verify')
  @HttpCode(200)
  async otpVerify(@Body(zod(otpVerify)) b: z.infer<typeof otpVerify>) {
    return reply(await this.auth.verifyPhone(b.phone, b.code));
  }

  @Post('google')
  @HttpCode(200)
  async google(@Body(zod(google)) b: z.infer<typeof google>) {
    return reply(await this.auth.google(b.idToken));
  }

  @Post('apple')
  @HttpCode(200)
  async apple(@Body(zod(apple)) b: z.infer<typeof apple>) {
    return reply(await this.auth.apple(b.identityToken, b.name));
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body(zod(refresh)) b: z.infer<typeof refresh>) {
    return this.tokens.rotate(b.refreshToken);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Body(zod(refresh)) b: z.infer<typeof refresh>) {
    await this.tokens.revoke(b.refreshToken);
  }
}
