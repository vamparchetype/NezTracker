import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { logger } from '../config/logger.js';
import { asyncHandler, badRequest, conflict, forbidden, notFound } from '../utils/httpError.js';
import { getStudentDashboard } from '../services/dashboard.service.js';
import { fanOutAdminTask, giveAdminTasksToStudent, syncAdminTaskCopies } from '../services/adminTask.service.js';
import { findTasks } from './task.controller.js';
import { userSelect } from '../utils/serialize.js';

// ===================== Statistik =====================

export const stats = asyncHandler(async (_req, res) => {
  const [totalStudents, totalTasks, doneTasks, byCourseRaw, courses, byStatusRaw, byTypeRaw, newStudents, adminTaskCount] =
    await Promise.all([
      prisma.user.count({ where: { role: 'user' } }),
      prisma.task.count(),
      prisma.task.count({ where: { status: 'selesai' } }),
      prisma.task.groupBy({ by: ['courseId'], _count: { _all: true } }),
      prisma.course.findMany({ orderBy: { id: 'asc' } }),
      prisma.task.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.task.groupBy({ by: ['taskType'], _count: { _all: true } }),
      prisma.user.findMany({
        where: { role: 'user' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { ...userSelect, _count: { select: { tasks: true } } },
      }),
      prisma.adminTask.count(),
    ]);

  const countByCourse = Object.fromEntries(byCourseRaw.map((r) => [r.courseId, r._count._all]));
  const byCourse = courses
    .map((c) => ({ courseId: c.id, courseName: c.courseName, dayOfWeek: c.dayOfWeek, total: countByCourse[c.id] ?? 0 }))
    .filter((c) => c.dayOfWeek || c.total > 0)
    .sort((a, b) => b.total - a.total);

  const byStatus = Object.fromEntries(byStatusRaw.map((r) => [r.status, r._count._all]));
  const byType = Object.fromEntries(byTypeRaw.map((r) => [r.taskType, r._count._all]));

  res.json({
    totalStudents,
    totalTasks,
    doneTasks,
    adminTaskCount,
    completionRate: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0,
    topCourse: byCourse[0]?.total ? byCourse[0] : null,
    byCourse,
    byStatus: {
      belum_dikerjakan: byStatus.belum_dikerjakan ?? 0,
      sedang_dikerjakan: byStatus.sedang_dikerjakan ?? 0,
      selesai: byStatus.selesai ?? 0,
    },
    byType: { individu: byType.individu ?? 0, kelompok: byType.kelompok ?? 0 },
    newStudents: newStudents.map(({ _count, ...u }) => ({ ...u, taskCount: _count.tasks })),
  });
});

// ===================== Pengguna (CRUD) =====================

export const listUsers = asyncHandler(async (req, res) => {
  const { search, page, pageSize, role } = req.valid.query;
  // Prisma = parameterized query (SECURITY A03)
  const where = {
    ...(role !== 'all' ? { role } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { nim: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { ...userSelect, _count: { select: { tasks: true } } },
    }),
  ]);

  const doneRaw = users.length
    ? await prisma.task.groupBy({
        by: ['userId'],
        where: { userId: { in: users.map((u) => u.id) }, status: 'selesai' },
        _count: { _all: true },
      })
    : [];
  const doneMap = Object.fromEntries(doneRaw.map((r) => [r.userId, r._count._all]));

  res.json({
    users: users.map(({ _count, ...u }) => ({
      ...u,
      taskCount: _count.tasks,
      doneCount: doneMap[u.id] ?? 0,
    })),
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  });
});

const assertUnique = async ({ email, nim }, exceptId) => {
  if (!email && !nim) return;
  const clash = await prisma.user.findFirst({
    where: {
      ...(exceptId ? { id: { not: exceptId } } : {}),
      OR: [...(email ? [{ email }] : []), ...(nim ? [{ nim }] : [])],
    },
    select: { email: true },
  });
  if (clash) throw conflict(clash.email === email ? 'Email sudah dipakai akun lain' : 'NIM sudah dipakai akun lain');
};

export const createUser = asyncHandler(async (req, res) => {
  const { name, nim, email, password, role } = req.body;
  await assertUnique({ email, nim });
  const user = await prisma.user.create({
    data: { name, nim: nim || null, email, role, passwordHash: await bcrypt.hash(password, 12) },
    select: userSelect,
  });
  if (role === 'user') await giveAdminTasksToStudent(user.id);
  logger.info({ adminId: req.user.id, userId: user.id, role }, 'Admin membuat akun');
  res.status(201).json({ user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const target = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true, email: true } });
  if (!target) throw notFound('Pengguna tidak ditemukan');
  if (userId === req.user.id && req.body.role && req.body.role !== 'admin') {
    throw forbidden('Tidak bisa menurunkan peran akun sendiri');
  }

  const { password, ...rest } = req.body;
  await assertUnique(rest, userId);
  const nextRole = rest.role ?? target.role;
  if (nextRole === 'user' && rest.nim === null) throw badRequest('NIM wajib untuk mahasiswa');

  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.update({
      where: { id: userId },
      data: {
        ...rest,
        ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}),
        // Email baru belum terbukti milik pengguna
        ...(rest.email && rest.email !== target.email ? { emailVerifiedAt: null } : {}),
      },
      select: userSelect,
    });
    // Reset password = keluarkan semua sesi pengguna tersebut
    if (password) {
      await tx.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    }
    return u;
  });

  if (target.role === 'admin' && nextRole === 'user') await giveAdminTasksToStudent(userId);
  logger.info({ adminId: req.user.id, userId, fields: Object.keys(req.body).filter((k) => k !== 'password'), passwordReset: !!password }, 'Admin mengubah akun');
  res.json({ user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (userId === req.user.id) throw forbidden('Tidak bisa menghapus akun sendiri');
  const { count } = await prisma.user.deleteMany({ where: { id: userId } });
  if (!count) throw notFound('Pengguna tidak ditemukan');
  logger.info({ adminId: req.user.id, userId }, 'Admin menghapus akun');
  res.status(204).end();
});

export const inspectUser = asyncHandler(async (req, res) => {
  const student = await prisma.user.findFirst({
    where: { id: req.params.userId, role: 'user' },
    select: userSelect,
  });
  if (!student) throw notFound('Mahasiswa tidak ditemukan');

  // SECURITY A09: catat setiap akses pemantauan
  logger.info({ adminId: req.user.id, studentId: student.id }, 'Admin memantau dashboard mahasiswa');

  const [dashboard, tasks] = await Promise.all([
    getStudentDashboard(student.id),
    findTasks(student.id, { sort: 'due_asc' }),
  ]);
  res.json({ student, dashboard, tasks });
});

// ===================== Mata kuliah (CRUD) =====================

export const listCourses = asyncHandler(async (_req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: [{ dayOfWeek: { sort: 'asc', nulls: 'last' } }, { startTime: 'asc' }, { courseName: 'asc' }],
    include: { _count: { select: { tasks: true, adminTasks: true } } },
  });
  res.json({
    courses: courses.map(({ _count, ...c }) => ({ ...c, taskCount: _count.tasks, adminTaskCount: _count.adminTasks })),
  });
});

export const createCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.create({ data: req.body });
  res.status(201).json({ course });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.update({ where: { id: req.params.id }, data: req.body });
  res.json({ course });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const [tasks, adminTasks] = await Promise.all([
    prisma.task.count({ where: { courseId: id } }),
    prisma.adminTask.count({ where: { courseId: id } }),
  ]);
  if (tasks || adminTasks) {
    throw conflict(`Mata kuliah masih dipakai ${tasks + adminTasks} tugas. Pindahkan atau hapus tugasnya dulu.`);
  }
  await prisma.course.delete({ where: { id } });
  res.status(204).end();
});

// ===================== Tugas admin (CRUD, untuk semua mahasiswa) =====================

const adminTaskInclude = {
  course: { select: { id: true, courseName: true, dayOfWeek: true } },
  createdBy: { select: { id: true, name: true } },
};

const withProgress = async (list) => {
  if (!list.length) return [];
  const raw = await prisma.task.groupBy({
    by: ['adminTaskId', 'status'],
    where: { adminTaskId: { in: list.map((t) => t.id) } },
    _count: { _all: true },
  });
  return list.map((t) => {
    const rows = raw.filter((r) => r.adminTaskId === t.id);
    const assigned = rows.reduce((n, r) => n + r._count._all, 0);
    const done = rows.find((r) => r.status === 'selesai')?._count._all ?? 0;
    return { ...t, assigned, done };
  });
};

export const listAdminTasks = asyncHandler(async (_req, res) => {
  const list = await prisma.adminTask.findMany({ include: adminTaskInclude, orderBy: { dueDate: 'asc' } });
  res.json({ tasks: await withProgress(list) });
});

const assertCourse = async (courseId) => {
  if (courseId === undefined) return;
  const ok = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
  if (!ok) throw badRequest('Mata kuliah tidak ditemukan', [{ field: 'courseId', message: 'Mata kuliah tidak ditemukan' }]);
};

export const createAdminTask = asyncHandler(async (req, res) => {
  await assertCourse(req.body.courseId);
  const task = await prisma.adminTask.create({
    data: { ...req.body, createdById: req.user.id },
    include: adminTaskInclude,
  });
  const assigned = await fanOutAdminTask(task);
  logger.info({ adminId: req.user.id, adminTaskId: task.id, assigned }, 'Tugas admin dibagikan');
  res.status(201).json({ task: { ...task, assigned, done: 0 } });
});

export const updateAdminTask = asyncHandler(async (req, res) => {
  await assertCourse(req.body.courseId);
  const task = await prisma.adminTask.update({ where: { id: req.params.id }, data: req.body, include: adminTaskInclude });
  await syncAdminTaskCopies(task);
  // Mahasiswa yang belum menerima (mis. baru dibuat) ikut menerima
  await fanOutAdminTask(task);
  const [withP] = await withProgress([task]);
  res.json({ task: withP });
});

export const deleteAdminTask = asyncHandler(async (req, res) => {
  // Salinan di akun mahasiswa ikut terhapus (ON DELETE CASCADE)
  await prisma.adminTask.delete({ where: { id: req.params.id } });
  logger.info({ adminId: req.user.id, adminTaskId: req.params.id }, 'Tugas admin dihapus');
  res.status(204).end();
});
