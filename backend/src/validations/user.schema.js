import { z } from 'zod';
import { nameSchema, nimSchema, passwordSchema } from './common.schema.js';

// Email tidak bisa diubah dari Profil (hanya admin lewat halaman Pengguna)
export const updateProfileSchema = z
  .object({ name: nameSchema, nim: nimSchema, email: z.any() })
  .partial()
  .refine((v) => v.email === undefined, { message: 'Email tidak bisa diubah', path: ['email'] })
  .refine((v) => Object.keys(v).length > 0, 'Tidak ada data yang diubah');

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Password lama wajib diisi').max(72),
    newPassword: passwordSchema,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: 'Password baru harus berbeda dari password lama',
    path: ['newPassword'],
  });

// Reset / buat password dari Profil memakai kode OTP yang dikirim ke email akun
export const otpPasswordSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Kode harus 6 digit angka'),
  newPassword: passwordSchema,
});

export const listUsersQuery = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});
