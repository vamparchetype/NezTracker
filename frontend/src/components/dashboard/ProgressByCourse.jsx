import { DAY_ACCENT, DAYS, NO_DAY } from '@/lib/constants';
import { cn } from '@/lib/utils';

// Progres penyelesaian per mata kuliah (track nested, isi lavender-deep)
export function ProgressByCourse({ byCourse }) {
  const groups = [...DAYS, NO_DAY]
    .map((day) => ({ day, items: byCourse.filter((c) => (c.dayOfWeek ?? NO_DAY) === day) }))
    .filter((g) => g.items.length);

  return (
    <section className="bento h-full">
      <h2 className="mb-4 text-headline-md">Progres per mata kuliah</h2>
      <div className="grid gap-5">
        {groups.map(({ day, items }) => (
          <div key={day}>
            <p className="mb-2 flex items-center gap-2 text-caption text-muted-foreground">
              <span className={cn('size-2 rounded-full', DAY_ACCENT[day])} /> {day === NO_DAY ? 'Lainnya (tanpa jadwal)' : day}
            </p>
            <div className="grid gap-3">
              {items.map((c) => {
                const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
                return (
                  <div key={c.courseId}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3">
                      <p className="truncate font-medium">{c.courseName}</p>
                      <p className="shrink-0 font-mono text-[12px] text-muted-foreground">
                        {c.done}/{c.total}
                      </p>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-nested"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${c.courseName} ${pct}% selesai`}
                    >
                      <div className="h-full rounded-full bg-lavender-deep transition-[width] duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
