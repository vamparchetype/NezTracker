import { prisma } from '../config/prisma.js';
import { formatWib } from '../utils/day.js';

const copyFields = (t) => ({
  courseId: t.courseId,
  title: t.title,
  description: t.description,
  taskType: t.taskType,
  priority: t.priority,
  dueDate: t.dueDate,
});

// Bagikan satu tugas admin ke semua mahasiswa (yang belum punya salinannya),
// lalu beri mereka notifikasi in-app "Tugas baru".
export async function fanOutAdminTask(adminTask, client = prisma) {
  const students = await client.user.findMany({
    where: { role: 'user', tasks: { none: { adminTaskId: adminTask.id } } },
    select: { id: true },
  });
  if (!students.length) return 0;
  const { count } = await client.task.createMany({
    data: students.map((s) => ({ ...copyFields(adminTask), userId: s.id, source: 'admin', adminTaskId: adminTask.id })),
    skipDuplicates: true,
  });

  const courseName =
    adminTask.course?.courseName ??
    (await client.course.findUnique({ where: { id: adminTask.courseId }, select: { courseName: true } }))?.courseName;
  await client.notification.createMany({
    data: students.map((s) => ({
      userId: s.id,
      title: `Tugas baru: ${adminTask.title}`.slice(0, 150),
      message: `${courseName ?? 'Dari admin'} · tenggat ${formatWib(adminTask.dueDate)} WIB`.slice(0, 255),
    })),
  });
  return count;
}

// Mahasiswa baru menerima semua tugas admin yang tenggatnya belum lewat
export async function giveAdminTasksToStudent(userId, client = prisma) {
  const active = await client.adminTask.findMany({ where: { dueDate: { gte: new Date() } } });
  if (!active.length) return 0;
  const { count } = await client.task.createMany({
    data: active.map((t) => ({ ...copyFields(t), userId, source: 'admin', adminTaskId: t.id })),
    skipDuplicates: true,
  });
  return count;
}

// Perubahan oleh admin ikut diterapkan ke semua salinan (status mahasiswa tidak disentuh)
export async function syncAdminTaskCopies(adminTask, client = prisma) {
  const { count } = await client.task.updateMany({ where: { adminTaskId: adminTask.id }, data: copyFields(adminTask) });
  return count;
}
