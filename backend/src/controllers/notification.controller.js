import { prisma } from '../config/prisma.js';
import { asyncHandler, notFound } from '../utils/httpError.js';
import { processDueReminders } from '../services/reminder.service.js';

export const listNotifications = asyncHandler(async (req, res) => {
  // Reminder jatuh tempo diproses dulu agar langsung ikut di respons ini
  await processDueReminders(req.user.id);
  const [notifications, unread] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: { reminder: { select: { taskId: true } } },
    }),
    prisma.notification.count({ where: { userId: req.user.id, isRead: false } }),
  ]);
  res.json({ notifications, unread });
});

export const markRead = asyncHandler(async (req, res) => {
  const { count } = await prisma.notification.updateMany({
    where: { id: req.params.id, userId: req.user.id },
    data: { isRead: true },
  });
  if (!count) throw notFound('Notifikasi tidak ditemukan');
  res.json({ ok: true });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
  res.json({ ok: true });
});
