import { z } from 'zod';
import { emailSchema, nameSchema, nimSchema, passwordSchema } from './common.schema.js';

export const registerSchema = z.object({
  name: nameSchema,
  nim: nimSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const otpCodeSchema = z.string().trim().regex(/^\d{6}$/, 'Kode harus 6 digit angka');

// ID token dari tombol Google Identity Services
export const googleLoginSchema = z.object({
  credential: z.string().min(20, 'Token Google tidak valid').max(4096),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z.object({
  email: emailSchema,
  code: otpCodeSchema,
  newPassword: passwordSchema,
});

// Login dengan email atau NIM
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email / NIM wajib diisi').max(100),
  password: z.string().min(1, 'Password wajib diisi').max(72),
});
