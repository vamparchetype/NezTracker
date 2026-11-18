import { z } from 'zod';

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis'];
export const TASK_TYPES = ['individu', 'kelompok'];
export const TASK_STATUSES = ['belum_dikerjakan', 'sedang_dikerjakan', 'selesai'];
export const PRIORITIES = ['rendah', 'sedang', 'tinggi'];

export const uuidParam = (name = 'id') => z.object({ [name]: z.string().uuid('ID tidak valid') });

export const passwordSchema = z
  .string()
  .min(8, 'Password minimal 8 karakter')
  .max(72, 'Password maksimal 72 karakter')
  .regex(/[a-z]/, 'Password harus mengandung huruf kecil')
  .regex(/[A-Z]/, 'Password harus mengandung huruf besar')
  .regex(/[0-9]/, 'Password harus mengandung angka');

export const nimSchema = z
  .string()
  .trim()
  .min(5, 'NIM minimal 5 karakter')
  .max(20, 'NIM maksimal 20 karakter')
  .regex(/^[A-Za-z0-9]+$/, 'NIM hanya boleh huruf dan angka');

export const emailSchema = z.string().trim().toLowerCase().email('Email tidak valid').max(100);
export const nameSchema = z.string().trim().min(2, 'Nama minimal 2 karakter').max(100, 'Nama maksimal 100 karakter');
