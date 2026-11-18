import { prisma } from '../config/prisma.js';
import { asyncHandler, badRequest, notFound } from '../utils/httpError.js';

const MAX_REMINDERS_PER_TASK = 3; // SECURITY A04

const ownTask = async (taskId, userId) => {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId }, select: { id: true, dueDate: true } });
  if (!task) throw notFound('Tugas tidak ditemukan');
  return task;
};

export const listReminders = asyncHandler(async (req, res) => {
  await ownTask(req.params.id, req.user.id);
  const reminders = await prisma.reminder.findMany({
    where: { taskId: req.params.id },
    orderBy: { remindAt: 'asc' },
  });
  res.json({ reminders });
});

export const createReminder = asyncHandler(async (req, res) => {
  const task = await ownTask(req.params.id, req.user.id);
  const { remindAt, message } = req.body;

  if (remindAt <= new Date()) throw badRequest('Waktu pengingat harus di masa depan');
  if (remindAt > task.dueDate) throw badRequest('Waktu pengingat tidak boleh melewati tenggat tugas');

  const count = await prisma.reminder.count({ where: { taskId: task.id } });
  if (count >= MAX_REMINDERS_PER_TASK) {
    throw badRequest(`Maksimal ${MAX_REMINDERS_PER_TASK} pengingat per tugas`);
  }

  const reminder = await prisma.reminder.create({
    data: { taskId: task.id, remindAt, message: message || null },
  });
  res.status(201).json({ reminder });
});

export const deleteReminder = asyncHandler(async (req, res) => {
  const { count } = await prisma.reminder.deleteMany({
    where: { id: req.params.id, task: { userId: req.user.id } },
  });
  if (!count) throw notFound('Pengingat tidak ditemukan');
  res.status(204).end();
});
