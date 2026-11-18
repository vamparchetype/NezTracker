import { motion } from 'framer-motion';
import { CalendarDays, Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { TaskCard } from '@/components/tasks/TaskCard';
import { DAY_ACCENT } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function TodaySchedule({ schedule, readOnly, handlers }) {
  const { today, isClassDay, scheduleDay, courses } = schedule;

  return (
    <section className="bento flex h-full flex-col">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-headline-md">{isClassDay ? `Jadwal hari ini · ${today}` : `Jadwal berikutnya · ${scheduleDay}`}</h2>
          <p className="text-muted-foreground">
            {isClassDay ? 'Mata kuliah dan tugas yang terkait.' : `Hari ${today} tidak ada kuliah. Persiapkan untuk ${scheduleDay}.`}
          </p>
        </div>
        <span className={cn('rounded-full px-3 py-1 text-caption text-on-pastel', DAY_ACCENT[scheduleDay])}>{scheduleDay}</span>
      </div>

      <div className="grid flex-1 gap-4 md:grid-cols-2">
        {courses.map((course, i) => (
          <motion.div
            key={course.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="flex flex-col gap-3 rounded-lg border border-border-subtle p-4"
          >
            <div className="flex items-start gap-3">
              <div className={cn('grid size-10 shrink-0 place-items-center rounded-md text-on-pastel', DAY_ACCENT[course.dayOfWeek])}>
                <CalendarDays className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] leading-5 font-semibold">{course.courseName}</p>
                {course.startTime && (
                  <p className="mt-0.5 flex items-center gap-1 font-mono text-[12px] text-muted-foreground">
                    <Clock className="size-3" /> {course.startTime}–{course.endTime}
                  </p>
                )}
              </div>
              {!readOnly && (
                <Button variant="ghost" size="icon-sm" onClick={() => handlers?.onCreate(course.id)} aria-label={`Tambah tugas ${course.courseName}`}>
                  <Plus />
                </Button>
              )}
            </div>
            {course.tasks.length ? (
              <div className="grid gap-2">
                {course.tasks.slice(0, 3).map((t) => (
                  <TaskCard key={t.id} task={t} compact readOnly={readOnly} {...handlers} />
                ))}
                {course.tasks.length > 3 && (
                  <p className="text-caption text-muted-foreground">+{course.tasks.length - 3} tugas lainnya</p>
                )}
              </div>
            ) : (
              <EmptyState className="py-6" title="Tidak ada tugas aktif" description="Belum ada tugas untuk mata kuliah ini." />
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
