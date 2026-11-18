import { z } from 'zod';
import { DAYS, PRIORITIES, TASK_TYPES, emailSchema, nameSchema, nimSchema, passwordSchema } from './common.schema.js';

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format jam HH:mm')
  .nullable()
  .optional();

export const courseSchema = z
  .object({
    courseName: z.string().trim().min(2, 'Nama mata kuliah minimal 2 karakter').max(150),
    dayOfWeek: z.enum(DAYS).nullable(),
    startTime: time,
    endTime: time,
  })
  .refine((v) => !v.startTime || !v.endTime || v.startTime < v.endTime, {
    message: 'Jam selesai harus setelah jam mulai',
    path: ['endTime'],
  });

export const courseUpdateSchema = z
  .object({
    courseName: z.string().trim().min(2).max(150),
    dayOfWeek: z.enum(DAYS).nullable(),
    startTime: time,
    endTime: time,
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Tidak ada data yang diubah');

export const courseIdParam = z.object({ id: z.coerce.number().int().min(1, 'ID tidak valid') });

export const adminTaskSchema = z.object({
  courseId: z.coerce.number().int().min(1, 'Mata kuliah tidak valid'),
  title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(150),
  description: z.string().trim().max(2000).optional().nullable(),
  taskType: z.enum(TASK_TYPES),
  priority: z.enum(PRIORITIES),
  dueDate: z.coerce.date({ message: 'Tanggal tenggat tidak valid' }),
});

export const adminTaskUpdateSchema = adminTaskSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Tidak ada data yang diubah');

export const createUserSchema = z
  .object({
    name: nameSchema,
    nim: nimSchema.optional().nullable(),
    email: emailSchema,
    password: passwordSchema,
    role: z.enum(['user', 'admin']).default('user'),
  })
  .refine((v) => v.role === 'admin' || !!v.nim, { message: 'NIM wajib untuk mahasiswa', path: ['nim'] });

export const updateUserSchema = z
  .object({
    name: nameSchema,
    nim: nimSchema.nullable(),
    email: emailSchema,
    password: passwordSchema, // reset password oleh admin
    role: z.enum(['user', 'admin']),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Tidak ada data yang diubah');

export const listUsersAdminQuery = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum(['user', 'admin', 'all']).default('user'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});
