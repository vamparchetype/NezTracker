import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET minimal 32 karakter'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET minimal 32 karakter'),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_AVATAR_BUCKET: z.string().default('avatars'),
  LOG_LEVEL: z.string().default('info'),
  // Login Google (Google Identity Services). Kosong = endpoint /auth/google menjawab 503.
  GOOGLE_CLIENT_ID: z.string().trim().optional().default(''),
  // SMTP untuk email OTP. Kosong di development = kode ditulis ke log, bukan dikirim.
  SMTP_HOST: z.string().trim().optional().default(''),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: z.string().trim().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  MAIL_FROM: z.string().trim().optional().default(''),
}).refine((v) => v.NODE_ENV !== 'production' || (v.SMTP_HOST && v.SMTP_USER && v.SMTP_PASS && v.MAIL_FROM), {
  message: 'SMTP_HOST, SMTP_USER, SMTP_PASS, dan MAIL_FROM wajib diisi di production',
  path: ['SMTP_HOST'],
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Konfigurasi .env tidak valid:');
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
