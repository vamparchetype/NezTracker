import { motion } from 'framer-motion';
import { AlarmClock, CheckCircle2, ListTodo, Timer, User, Users } from 'lucide-react';
import { KpiCard, KpiValue } from './KpiCard';
import { TodaySchedule } from './TodaySchedule';
import { DeadlineList } from './DeadlineList';
import { ProgressByCourse } from './ProgressByCourse';
import { WeeklyTrendChart } from './WeeklyTrendChart';
import { fmtRelative } from '@/lib/format';

/**
 * Tampilan dashboard mahasiswa. Dipakai mahasiswa sendiri dan Admin (readOnly).
 * Saat readOnly, semua aksi ubah/hapus disembunyikan.
 */
export function StudentDashboardView({ data, readOnly = false, handlers }) {
  const { summary, schedule, upcoming, overdueTasks, byCourse, byType, weekly, lastActivityAt } = data;
  const typeTotal = byType.individu + byType.kelompok || 1;

  return (
    <div className="grid gap-4 md:gap-6">
      {/* Baris KPI: 4 kartu (12 kolom → 3 + 3 + 3 + 3) */}
      <div className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-4">
        <KpiCard index={0} variant="dark" label="Total tugas" value={summary.total} icon={ListTodo} hint={`${summary.completionRate}% selesai`} />
        <KpiCard index={1} label="Belum selesai" value={summary.unfinished} icon={Timer} hint={`${summary.inProgress} sedang dikerjakan`} />
        <KpiCard index={2} variant="mint" label="Selesai" value={summary.done} icon={CheckCircle2} hint="Kerja bagus!" />
        <KpiCard
          index={3}
          variant="cream"
          label="Mendekati deadline"
          value={summary.dueSoon}
          icon={AlarmClock}
          hint={summary.overdue ? `${summary.overdue} terlambat` : '≤ 48 jam ke depan'}
        />
      </div>

      {/* Jadwal hari ini (8) + tenggat (4) */}
      <div className="grid gap-4 md:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <TodaySchedule schedule={schedule} readOnly={readOnly} handlers={handlers} />
        </div>
        <div className="xl:col-span-4">
          <DeadlineList upcoming={upcoming} overdue={overdueTasks} readOnly={readOnly} handlers={handlers} />
        </div>
      </div>

      {/* Tren deadline mingguan (12) */}
      <WeeklyTrendChart weekly={weekly} />

      {/* Progres (8) + beban individu/kelompok (4) */}
      <div className="grid gap-4 md:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ProgressByCourse byCourse={byCourse} />
        </div>
        <section className="bento flex flex-col gap-5 xl:col-span-4">
          <div>
            <h2 className="text-headline-md">Beban tugas</h2>
            <p className="text-muted-foreground">Individu vs kelompok</p>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-nested">
            <motion.div
              className="bg-pink"
              initial={{ width: 0 }}
              animate={{ width: `${(byType.individu / typeTotal) * 100}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <motion.div
              className="bg-lavender-deep"
              initial={{ width: 0 }}
              animate={{ width: `${(byType.kelompok / typeTotal) * 100}%` }}
              transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bento-nested">
              <User className="mb-2 size-4 text-muted-foreground" />
              <p className="text-headline-md">
                <KpiValue value={byType.individu} />
              </p>
              <p className="text-caption text-muted-foreground">Individu</p>
            </div>
            <div className="bento-nested">
              <Users className="mb-2 size-4 text-muted-foreground" />
              <p className="text-headline-md">
                <KpiValue value={byType.kelompok} />
              </p>
              <p className="text-caption text-muted-foreground">Kelompok</p>
            </div>
          </div>
          <div className="mt-auto rounded-lg bg-lavender p-4 text-on-pastel">
            <p className="text-caption opacity-70">Aktivitas terakhir</p>
            <p className="font-semibold">{lastActivityAt ? fmtRelative(lastActivityAt) : 'Belum ada aktivitas'}</p>
          </div>
        </section>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="grid gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl bg-card shadow-card" />
        ))}
      </div>
      <div className="grid gap-4 md:gap-6 xl:grid-cols-12">
        <div className="h-80 animate-pulse rounded-xl bg-card shadow-card xl:col-span-8" />
        <div className="h-80 animate-pulse rounded-xl bg-card shadow-card xl:col-span-4" />
      </div>
      <div className="h-[340px] animate-pulse rounded-xl bg-card shadow-card" />
    </div>
  );
}
