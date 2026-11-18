import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/common/PageHeader';
import { useTaskDialogs } from '@/components/tasks/useTaskDialogs';
import { useCourses, useTasks } from '@/hooks/useTasks';
import { DAY_ACCENT, DAYS } from '@/lib/constants';
import { cn } from '@/lib/utils';

const todayName = () => ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][new Date().getDay()];

export default function SchedulePage() {
  const { data: courses = [], isLoading } = useCourses();
  const { data: tasks = [] } = useTasks({});
  const { handlers, dialogs } = useTaskDialogs();
  const today = todayName();

  const stat = (courseId) => {
    const list = tasks.filter((t) => t.courseId === courseId);
    return { open: list.filter((t) => t.status !== 'selesai').length, total: list.length };
  };

  return (
    <>
      <PageHeader title="Jadwal kuliah" description="Jadwal tetap Senin–Kamis beserta jumlah tugas aktif tiap mata kuliah." />
      <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
        {DAYS.map((day, i) => (
          <motion.section
            key={day}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={cn('bento flex flex-col gap-4', day === today && 'ring-2 ring-lavender-deep')}
          >
            <div className="flex items-center justify-between">
              <span className={cn('rounded-full px-3 py-1 text-caption font-semibold text-on-pastel', DAY_ACCENT[day])}>{day}</span>
              {day === today && <span className="text-caption font-semibold text-lavender-deep">Hari ini</span>}
            </div>
            {isLoading
              ? Array.from({ length: 2 }).map((_, k) => <div key={k} className="h-32 animate-pulse rounded-lg bg-nested" />)
              : courses
                  .filter((c) => c.dayOfWeek === day)
                  .map((c) => {
                    const s = stat(c.id);
                    return (
                      <div key={c.id} className="bento-nested flex flex-col gap-3">
                        <div>
                          <p className="text-[15px] leading-5 font-semibold">{c.courseName}</p>
                          {c.startTime && (
                            <p className="mt-1 flex items-center gap-1 font-mono text-[12px] text-muted-foreground">
                              <Clock className="size-3" /> {c.startTime}–{c.endTime}
                            </p>
                          )}
                        </div>
                        <p className="text-muted-foreground">
                          <span className="font-semibold text-foreground">{s.open}</span> tugas aktif · {s.total} total
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" asChild className="flex-1">
                            <Link to={`/tasks?courseId=${c.id}`}>
                              Lihat <ArrowRight />
                            </Link>
                          </Button>
                          <Button size="icon-sm" variant="accent" onClick={() => handlers.onCreate(c.id)} aria-label={`Tambah tugas ${c.courseName}`}>
                            <Plus />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
          </motion.section>
        ))}
      </div>

      {/* Mata kuliah tanpa jadwal tetap: tampil bila ada tugasnya */}
      {(() => {
        const others = courses.filter((c) => !c.dayOfWeek && stat(c.id).total > 0);
        if (!others.length) return null;
        return (
          <section className="bento mt-4 md:mt-6">
            <h2 className="text-headline-md">Mata kuliah lainnya</h2>
            <p className="mb-4 text-muted-foreground">Belum punya jadwal tetap. Admin bisa mengatur harinya.</p>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {others.map((c) => {
                const s = stat(c.id);
                return (
                  <Link key={c.id} to={`/tasks?courseId=${c.id}`} className="bento-nested flex flex-col gap-1 transition-colors hover:bg-lavender/40">
                    <p className="font-semibold">{c.courseName}</p>
                    <p className="text-caption text-muted-foreground">
                      {s.open} tugas aktif · {s.total} total
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })()}
      {dialogs}
    </>
  );
}
