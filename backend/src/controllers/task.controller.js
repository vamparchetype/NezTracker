import { prisma } from '../config/prisma.js';
import { asyncHandler, badRequest, forbidden, notFound } from '../utils/httpError.js';
import { taskInclude, getStudentDashboard } from '../services/dashboard.service.js';

const PRIORITY_ORDER = { tinggi: 0, sedang: 1, rendah: 2 };

export const buildTaskWhere = (userId, q = {}) => ({
  userId,
  ...(q.courseId ? { courseId: q.courseId } : {}),
  ...(q.day ? { course: { dayOfWeek: q.day } } : {}),
  ...(q.taskType ? { taskType: q.taskType } : {}),
  ...(q.status ? { status: q.status } : {}),
  ...(q.priority ? { priority: q.priority } : {}),
  ...(q.source ? { source: q.source } : {}),
  ...(q.search
    ? {
        OR: [
          { title: { contains: q.search, mode: 'insensitive' } },
          { description: { contains: q.search, mode: 'insensitive' } },
        ],
      }
    : {}),
});

const orderFor = (sort) => {
  switch (sort) {
    case 'due_desc':
      return { dueDate: 'desc' };
    case 'created_desc':
      return { createdAt: 'desc' };
    default:
      return { dueDate: 'asc' };
  }
};

export async function findTasks(userId, q = {}) {
  const tasks = await prisma.task.findMany({
    where: buildTaskWhere(userId, q),
    include: taskInclude,
    orderBy: orderFor(q.sort),
  });
  if (q.sort === 'priority') {
    tasks.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.dueDate - b.dueDate);
  }
  return tasks;
}

// SECURITY A01: setiap query memakai user_id dari JWT, bukan dari body
const findOwnTask = async (id, userId) => {
  const task = await prisma.task.findFirst({ where: { id, userId }, include: taskInclude });
  if (!task) throw notFound('Tugas tidak ditemukan');
  return task;
};

export const dashboard = asyncHandler(async (req, res) => {
  res.json(await getStudentDashboard(req.user.id));
});

export const listTasks = asyncHandler(async (req, res) => {
  res.json({ tasks: await findTasks(req.user.id, req.valid.query) });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: { ...taskInclude, reminders: { orderBy: { remindAt: 'asc' } } },
  });
  if (!task) throw notFound('Tugas tidak ditemukan');
  res.json({ task });
});

export const createTask = asyncHandler(async (req, res) => {
  await assertCourse(req.body.courseId);
  const task = await prisma.task.create({
    data: { ...req.body, userId: req.user.id },
    include: taskInclude,
  });
  res.status(201).json({ task });
});

// Tugas dari Admin dikunci: mahasiswa hanya boleh ubah status & pengingat
const assertEditable = async (id, userId) => {
  const task = await prisma.task.findFirst({ where: { id, userId }, select: { source: true } });
  if (!task) throw notFound('Tugas tidak ditemukan');
  if (task.source !== 'manual') {
    throw forbidden('Tugas dari Admin hanya bisa diubah statusnya');
  }
};

const assertCourse = async (courseId) => {
  if (courseId === undefined) return;
  const exists = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
  if (!exists) throw badRequest('Mata kuliah tidak ditemukan', [{ field: 'courseId', message: 'Mata kuliah tidak ditemukan' }]);
};

export const updateTask = asyncHandler(async (req, res) => {
  await assertEditable(req.params.id, req.user.id);
  await assertCourse(req.body.courseId);
  await prisma.task.updateMany({
    where: { id: req.params.id, userId: req.user.id, source: 'manual' },
    data: req.body,
  });
  res.json({ task: await findOwnTask(req.params.id, req.user.id) });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { count } = await prisma.task.updateMany({
    where: { id: req.params.id, userId: req.user.id },
    data: { status: req.body.status },
  });
  if (!count) throw notFound('Tugas tidak ditemukan');
  res.json({ task: await findOwnTask(req.params.id, req.user.id) });
});

export const deleteTask = asyncHandler(async (req, res) => {
  await assertEditable(req.params.id, req.user.id);
  await prisma.task.deleteMany({ where: { id: req.params.id, userId: req.user.id, source: 'manual' } });
  res.status(204).end();
});
