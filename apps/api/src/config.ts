import { z } from 'zod';

const list = z
  .string()
  .default('')
  .transform((s) =>
    s
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
  );

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().default(3000),
    DATABASE_URL: z.string().default('postgres://postgres@127.0.0.1:5432/tblp'),
    JWT_SECRET: z.string().min(32).default('dev-only-secret-change-me-before-deploying-0000'),
    ACCESS_TOKEN_MINUTES: z.coerce.number().int().positive().default(15),
    REFRESH_TOKEN_DAYS: z.coerce.number().int().positive().default(60),
    SMS_PROVIDER: z.enum(['dev', 'twilio']).default('dev'),
    TWILIO_ACCOUNT_SID: z.string().optional(),
    TWILIO_AUTH_TOKEN: z.string().optional(),
    TWILIO_VERIFY_SERVICE_SID: z.string().optional(),
    GOOGLE_CLIENT_IDS: list,
    APPLE_BUNDLE_IDS: list,
    /** Minutes a rider has to answer an ASAP request; scheduled requests get 24 hours. */
    ASAP_RESPONSE_MINUTES: z.coerce.number().int().positive().default(30),
  })
  .superRefine((c, ctx) => {
    if (c.NODE_ENV !== 'production') return;
    if (c.SMS_PROVIDER === 'dev') ctx.addIssue({ code: 'custom', message: 'SMS_PROVIDER=dev is not allowed in production' });
    if (c.JWT_SECRET.startsWith('dev-only')) ctx.addIssue({ code: 'custom', message: 'Set JWT_SECRET in production' });
  })
  .superRefine((c, ctx) => {
    if (c.SMS_PROVIDER === 'twilio' && !(c.TWILIO_ACCOUNT_SID && c.TWILIO_AUTH_TOKEN && c.TWILIO_VERIFY_SERVICE_SID)) {
      ctx.addIssue({ code: 'custom', message: 'SMS_PROVIDER=twilio needs TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_VERIFY_SERVICE_SID' });
    }
  });

export type Config = z.infer<typeof schema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    throw new Error('Invalid configuration:\n' + parsed.error.issues.map((i) => `- ${i.path.join('.') || 'config'}: ${i.message}`).join('\n'));
  }
  return parsed.data;
}

export const CONFIG = Symbol('CONFIG');
