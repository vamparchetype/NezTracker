import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpenCheck, ClipboardList, GraduationCap, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/common/PageHeader';
import { UserAvatar } from '@/components/common/UserAvatar';
import { EmptyState } from '@/components/common/EmptyState';
import { KpiCard, KpiValue } from '@/components/dashboard/KpiCard';
import { DashboardSkeleton } from '@/components/dashboard/StudentDashboardView';
import { useAdminStats } from '@/hooks/useAdmin';
import { DAY_ACCENT, STATUS, STATUS_ORDER } from '@/lib/constants';
import { fmtRelative } from '@/lib/format';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function AdminDashboardPage() {
  const { data, isLoading, error } = useAdminStats();

  return (
    <>
      <PageHeader title="Dashboard Administrator" description="Metrik keseluruhan sistem TaskTracker Mahasiswa." />
      {isLoading ? (
        <DashboardSkeleton />
      ) : error ? (
        <div className="bento text-destructive">{errorMessage(error)}</div>
      ) : (
        <AdminContent data={data} />
      )}
    </>
  );
}

function AdminContent({ data }) {
  const maxCourse = Math.max(1, ...data.byCourse.map((c) => c.total));
  const statusTotal = data.totalTasks || 1;

  return (
    <div className="grid gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-4">
        <KpiCard index={0} variant="dark" label="Mahasiswa terdaftar" value={data.totalStudents} icon={GraduationCap} />
        <KpiCard index={1} label="Total tugas di sistem" value={data.totalTasks} icon={ClipboardList} hint={`${data.doneTasks} selesai`} />
        <KpiCard index={2} variant="mint" label="Penyelesaian tugas" value={`${data.completionRate}%`} icon={Percent} hint="Seluruh mahasiswa" />
        <KpiCard
          index={3}
          variant="lavender"
          label="Mata kuliah tersibuk"
          value={data.topCourse ? data.topCourse.total : '–'}
          icon={BookOpenCheck}
          hint={data.topCourse ? data.topCourse.courseName : 'Belum ada tugas'}
        />
      </div>

      <div className="grid gap-4 md:gap-6 xl:grid-cols-12">
        <section className="bento xl:col-span-8">
          <h2 className="mb-1 text-headline-md">Tugas per mata kuliah</h2>
          <p className="mb-5 text-muted-foreground">Diurutkan dari yang paling banyak tugas.</p>
          <div className="grid gap-3">
            {data.byCourse.map((c, i) => (
              <div key={c.courseId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[220px_minmax(0,1fr)_auto]">
                <p className="flex min-w-0 items-center gap-2 truncate font-medium">
                  <span className={cn('size-2 shrink-0 rounded-full', DAY_ACCENT[c.dayOfWeek])} />
                  <span className="truncate">{c.courseName}</span>
                </p>
                <div className="order-3 col-span-2 h-2.5 overflow-hidden rounded-full bg-nested sm:order-none sm:col-span-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(c.total / maxCourse) * 100}%` }}
                    transition={{ delay: i * 0.04, duration: 0.5 }}
                    className={cn('h-full rounded-full', i === 0 && c.total ? 'bg-lavender-deep' : 'bg-lavender-deep/50')}
                  />
                </div>
                <p className="text-right font-mono text-[12px] text-muted-foreground">{c.total}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bento flex flex-col gap-4 xl:col-span-4">
          <h2 className="text-headline-md">Status tugas</h2>
          <div className="flex h-3 overflow-hidden rounded-full bg-nested">
            {STATUS_ORDER.map((s, i) => (
              <motion.div
                key={s}
                className={STATUS[s].dot}
                initial={{ width: 0 }}
                animate={{ width: `${(data.byStatus[s] / statusTotal) * 100}%` }}
                transition={{ delay: i * 0.08, duration: 0.5, ease: 'easeOut' }}
              />
            ))}
          </div>
          <div className="grid gap-2">
            {STATUS_ORDER.map((s) => (
              <div key={s} className="flex items-center gap-3 rounded-lg bg-nested p-3">
                <span className={cn('size-2.5 rounded-full', STATUS[s].dot)} />
                <span className="flex-1">{STATUS[s].label}</span>
                <KpiValue value={data.byStatus[s]} className="font-mono text-[12px]" />
              </div>
            ))}
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-pink p-3 text-on-pastel">
              <p className="text-caption opacity-70">Individu</p>
              <p className="text-headline-md">
                <KpiValue value={data.byType.individu} />
              </p>
            </div>
            <div className="rounded-lg bg-lavender p-3 text-on-pastel">
              <p className="text-caption opacity-70">Kelompok</p>
              <p className="text-headline-md">
                <KpiValue value={data.byType.kelompok} />
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="bento">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-headline-md">Mahasiswa terbaru</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/users">
              Lihat semua <ArrowRight />
            </Link>
          </Button>
        </div>
        {data.newStudents.length ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {data.newStudents.map((u) => (
              <Link
                key={u.id}
                to={`/admin/users/${u.id}`}
                className="flex items-center gap-3 rounded-lg bg-nested p-3 transition-colors hover:bg-lavender/40 lg:flex-col lg:text-center"
              >
                <UserAvatar user={u} className="size-10" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{u.name}</p>
                  <p className="truncate font-mono text-[12px] text-muted-foreground">{u.nim}</p>
                  <p className="text-caption text-subtle-foreground">{fmtRelative(u.createdAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState icon={GraduationCap} title="Belum ada mahasiswa" description="Mahasiswa yang mendaftar akan muncul di sini." />
        )}
      </section>
    </div>
  );
}
