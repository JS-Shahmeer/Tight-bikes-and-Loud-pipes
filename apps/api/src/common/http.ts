import {
  BadRequestException,
  createParamDecorator,
  SetMetadata,
  type ExecutionContext,
  type PipeTransform,
} from '@nestjs/common';
import type { ZodType } from 'zod';

/** Validates and parses a request part with a zod schema: `@Body(zod(schema)) body: Input`. */
export function zod<T>(schema: ZodType<T>): PipeTransform<unknown, T> {
  return {
    transform(value) {
      const r = schema.safeParse(value);
      if (!r.success) {
        throw new BadRequestException({
          message: 'Invalid request',
          issues: r.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
        });
      }
      return r.data;
    },
  };
}

export type AuthUser = { id: string };

/** The signed-in user, set by the auth guard. */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthUser => {
  return ctx.switchToHttp().getRequest().user;
});

export const IS_PUBLIC = 'tblp:isPublic';
/** Marks a route as reachable without signing in. Everything else needs a valid access token. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
