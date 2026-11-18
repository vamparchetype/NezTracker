import { z } from 'zod';

// Skema validasi client (selaras dengan backend/src/validations)
export const passwordSchema = z
  .string()
  .min(8, 'Minimal 8 karakter')
  .max(72, 'Maksimal 72 karakter')
  .regex(/[a-z]/, 'Harus ada huruf kecil')
  .regex(/[A-Z]/, 'Harus ada huruf besar')
  .regex(/[0-9]/, 'Harus ada angka');

const nim = z
  .string()
  .trim()
  .min(5, 'NIM minimal 5 karakter')
  .max(20, 'NIM maksimal 20 karakter')
  .regex(/^[A-Za-z0-9]+$/, 'NIM hanya huruf dan angka');
const email = z.string().trim().email('Email tidak valid').max(100);
const name = z.string().trim().min(2, 'Nama minimal 2 karakter').max(100);

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email / NIM wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
});

export const registerSchema = z
  .object({ name, nim, email, password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: 'Konfirmasi password tidak sama', path: ['confirm'] });

export const taskSchema = z.object({
  courseId: z.coerce.number({ message: 'Pilih mata kuliah' }).int().min(1, 'Pilih mata kuliah'),
  title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(150, 'Maksimal 150 karakter'),
  description: z.string().trim().max(2000, 'Maksimal 2000 karakter').optional(),
  taskType: z.enum(['individu', 'kelompok']),
  priority: z.enum(['rendah', 'sedang', 'tinggi']),
  status: z.enum(['belum_dikerjakan', 'sedang_dikerjakan', 'selesai']),
  dueDate: z.string().min(1, 'Tenggat wajib diisi'),
});

export const profileSchema = z.object({ name, nim, email });

const hhmm = z.union([z.literal(''), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format HH:mm')]);
export const courseSchema = z
  .object({
    courseName: z.string().trim().min(2, 'Minimal 2 karakter').max(150),
    dayOfWeek: z.string(),
    startTime: hhmm,
    endTime: hhmm,
  })
  .refine((v) => !v.startTime || !v.endTime || v.startTime < v.endTime, {
    message: 'Jam selesai harus setelah jam mulai',
    path: ['endTime'],
  });

export const userFormSchema = (editing) =>
  z
    .object({
      name,
      email,
      role: z.enum(['user', 'admin']),
      nim: z.string().trim().max(20).regex(/^[A-Za-z0-9]*$/, 'NIM hanya huruf dan angka').optional(),
      password: editing ? z.union([z.literal(''), passwordSchema]) : passwordSchema,
    })
    .refine((v) => v.role === 'admin' || (v.nim && v.nim.length >= 5), { message: 'NIM minimal 5 karakter', path: ['nim'] });

export const completeProfileSchema = z.object({ nim });

export const forgotEmailSchema = z.object({ email });

// Kode OTP + password baru (dipakai di Lupa password dan dialog Profil)
export const otpPasswordSchema = z
  .object({
    code: z.string().regex(/^\d{6}$/, 'Masukkan 6 digit kode'),
    newPassword: passwordSchema,
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { message: 'Konfirmasi password tidak sama', path: ['confirm'] });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Password lama wajib diisi'),
    newPassword: passwordSchema,
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { message: 'Konfirmasi password tidak sama', path: ['confirm'] });
