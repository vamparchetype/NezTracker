import { z } from 'zod';
import { DAYS, PRIORITIES, TASK_STATUSES, TASK_TYPES } from './common.schema.js';

const base = {
  courseId: z.coerce.number().int().min(1, 'Mata kuliah tidak valid'),
  title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(150, 'Judul maksimal 150 karakter'),
  description: z.string().trim().max(2000, 'Deskripsi maksimal 2000 karakter').optional().nullable(),
  taskType: z.enum(TASK_TYPES, { message: 'Jenis tugas tidak valid' }),
  priority: z.enum(PRIORITIES, { message: 'Prioritas tidak valid' }),
  dueDate: z.coerce.date({ message: 'Tanggal tenggat tidak valid' }),
};

export const createTaskSchema = z.object({
  ...base,
  status: z.enum(TASK_STATUSES).default('belum_dikerjakan'),
});

export const updateTaskSchema = z
  .object({ ...base, status: z.enum(TASK_STATUSES) })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Tidak ada data yang diubah');

export const updateStatusSchema = z.object({
  status: z.enum(TASK_STATUSES, { message: 'Status tidak valid' }),
});

export const listTaskQuery = z.object({
  day: z.enum(DAYS).optional(),
  courseId: z.coerce.number().int().min(1).optional(),
  source: z.enum(['manual', 'admin']).optional(),
  taskType: z.enum(TASK_TYPES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(['due_asc', 'due_desc', 'created_desc', 'priority']).default('due_asc'),
});
