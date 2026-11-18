import { z } from 'zod';

export const createReminderSchema = z.object({
  remindAt: z.coerce.date({ message: 'Waktu pengingat tidak valid' }),
  message: z.string().trim().max(255, 'Pesan maksimal 255 karakter').optional().nullable(),
});
