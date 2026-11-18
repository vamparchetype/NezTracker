import { prisma } from '../config/prisma.js';
import { CLASS_DAYS, WEEK_MS, nextClassDay, todayName, weekStartWib } from '../utils/day.js';

const DUE_SOON_MS = 48 * 60 * 60 * 1000;
const WEEKS_BACK = 4;
const WEEKS_AHEAD = 3;

/**
 * Tren mingguan untuk line chart: per minggu (Senin–Minggu WIB), berapa tugas
 * yang tenggatnya jatuh di minggu itu dan berapa di antaranya sudah selesai.
 * Rentang: WEEKS_BACK minggu lalu s.d. WEEKS_AHEAD minggu ke depan.
 */
function weeklyDeadlines(tasks, now) {
  const first = weekStartWib(now).getTime() - WEEKS_BACK * WEEK_MS;
  const weeks = Array.from({ length: WEEKS_BACK + WEEKS_AHEAD + 1 }, (_, i) => ({
    weekStart: new Date(first + i * WEEK_MS).toISOString(),
    isCurrent: i === WEEKS_BACK,
    total: 0,
    done: 0,
  }));
  for (const t of tasks) {
    const idx = Math.floor((t.dueDate.getTime() - first) / WEEK_MS);
    if (idx < 0 || idx >= weeks.length) continue;
    weeks[idx].total++;
    if (t.status === 'selesai') weeks[idx].done++;
  }
  return weeks;
}

export const taskInclude = {
  course: { select: { id: true, courseName: true, dayOfWeek: true, startTime: true, endTime: true } },
  _count: { select: { reminders: true } },
};

/**
 * Data dashboard satu mahasiswa. Dipakai oleh dashboard mahasiswa sendiri
 * dan oleh Admin (inspect, read-only).
 */
export async function getStudentDashboard(userId) {
  const now = new Date();
  const soon = new Date(now.getTime() + DUE_SOON_MS);

  const [tasks, courses] = await Promise.all([
    prisma.task.findMany({ where: { userId }, include: taskInclude, orderBy: { dueDate: 'asc' } }),
    prisma.course.findMany({ orderBy: { id: 'asc' } }),
  ]);

  const open = tasks.filter((t) => t.status !== 'selesai');
  const summary = {
    total: tasks.length,
    unfinished: open.length,
    inProgress: tasks.filter((t) => t.status === 'sedang_dikerjakan').length,
    done: tasks.length - open.length,
    dueSoon: open.filter((t) => t.dueDate >= now && t.dueDate <= soon).length,
    overdue: open.filter((t) => t.dueDate < now).length,
    completionRate: tasks.length ? Math.round(((tasks.length - open.length) / tasks.length) * 100) : 0,
  };

  const today = todayName(now);
  const isClassDay = CLASS_DAYS.includes(today);
  const scheduleDay = isClassDay ? today : nextClassDay(now);
  const todayCourses = courses
    .filter((c) => c.dayOfWeek === scheduleDay)
    .map((c) => ({ ...c, tasks: tasks.filter((t) => t.courseId === c.id && t.status !== 'selesai') }));

  // Mata kuliah terjadwal selalu tampil; mata kuliah tanpa jadwal hanya jika ada tugas
  const byCourse = courses
    .map((c) => {
      const ct = tasks.filter((t) => t.courseId === c.id);
      return {
        courseId: c.id,
        courseName: c.courseName,
        dayOfWeek: c.dayOfWeek,
        total: ct.length,
        done: ct.filter((t) => t.status === 'selesai').length,
      };
    })
    .filter((c) => c.dayOfWeek || c.total > 0);

  const bySource = {
    manual: tasks.filter((t) => t.source === 'manual').length,
    admin: tasks.filter((t) => t.source === 'admin').length,
  };

  const byType = {
    individu: tasks.filter((t) => t.taskType === 'individu').length,
    kelompok: tasks.filter((t) => t.taskType === 'kelompok').length,
  };

  const recentActivity = [...tasks].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);

  return {
    summary,
    schedule: { today, isClassDay, scheduleDay, courses: todayCourses },
    upcoming: open.filter((t) => t.dueDate >= now).slice(0, 6),
    overdueTasks: open.filter((t) => t.dueDate < now).slice(0, 6),
    byCourse,
    byType,
    bySource,
    weekly: weeklyDeadlines(tasks, now),
    recentActivity,
    lastActivityAt: recentActivity[0]?.updatedAt ?? null,
  };
}
