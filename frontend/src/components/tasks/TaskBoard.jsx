import { AnimatePresence } from 'framer-motion';
import { ClipboardList, Inbox } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { EmptyState } from '@/components/common/EmptyState';
import CountUp from '@/components/reactbits/CountUp';
import { STATUS, STATUS_ORDER } from '@/lib/constants';
import { cn } from '@/lib/utils';

const EMPTY_HINT = {
  belum_dikerjakan: 'Tugas baru akan muncul di sini.',
  sedang_dikerjakan: 'Ubah status kartu ke “Sedang Dikerjakan” untuk memindahkannya ke sini.',
  selesai: 'Tugas yang kamu tandai selesai akan terkumpul di sini.',
};

// Tampilan papan: 3 kolom status. Saat status diubah, kartu "pindah" dengan animasi layout.
export function TaskBoard({ tasks, readOnly, handlers }) {
  return (
    <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
      {STATUS_ORDER.map((s) => {
        const list = tasks.filter((t) => t.status === s);
        return (
          <section key={s} aria-labelledby={`col-${s}`} className="bento flex flex-col gap-3 p-4 md:p-5">
            <div className={cn('flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-3', STATUS[s].className)}>
              <span className={cn('size-2 rounded-full', STATUS[s].dot)} />
              <h2 id={`col-${s}`} className="text-[15px] leading-5 font-semibold">
                {STATUS[s].label}
              </h2>
              <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-card px-2 font-mono text-[12px] text-foreground">
                <CountUp to={list.length} duration={0.4} />
              </span>
            </div>
            <div className="grid gap-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((t) => (
                  <TaskCard key={t.id} task={t} readOnly={readOnly} {...handlers} />
                ))}
              </AnimatePresence>
              {!list.length && (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center">
                  <Inbox className="size-5 text-subtle-foreground" />
                  <p className="font-semibold text-muted-foreground">Belum ada tugas</p>
                  <p className="text-caption text-muted-foreground">{EMPTY_HINT[s]}</p>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function TaskGrid({ tasks, readOnly, handlers, emptyAction }) {
  if (!tasks.length) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Belum ada tugas"
        description="Tidak ada tugas yang cocok dengan filter ini."
        action={emptyAction}
        className="bg-card shadow-card"
      />
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} readOnly={readOnly} surface="card" {...handlers} />
        ))}
      </AnimatePresence>
    </div>
  );
}
