import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AlarmClock, PartyPopper } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { TaskCard } from '@/components/tasks/TaskCard';

export function DeadlineList({ upcoming, overdue, readOnly, handlers }) {
  const items = [...overdue, ...upcoming].slice(0, 6);
  return (
    <section className="bento flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-headline-md">Tenggat terdekat</h2>
        {!readOnly && (
          <Link to="/tasks" className="text-caption font-semibold text-lavender-deep hover:underline">
            Lihat semua
          </Link>
        )}
      </div>
      {items.length ? (
        <div className="grid gap-2">
          <AnimatePresence initial={false}>
            {items.map((t) => (
              <TaskCard key={t.id} task={t} compact readOnly={readOnly} {...handlers} />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <EmptyState
          icon={overdue.length ? AlarmClock : PartyPopper}
          title="Tidak ada tenggat"
          description="Semua tugas aktif sudah beres atau belum ada tugas."
          className="flex-1"
        />
      )}
    </section>
  );
}
