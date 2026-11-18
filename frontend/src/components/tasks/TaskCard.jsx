import { motion } from 'framer-motion';
import { BellRing, CalendarClock, Lock, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PriorityPill, SourcePill, TypePill } from '@/components/common/Pills';
import { StatusSelect } from './StatusSelect';
import { deadlineInfo } from '@/lib/format';
import { cn } from '@/lib/utils';

const TONE = {
  muted: 'text-muted-foreground',
  warning: 'text-on-cream',
  error: 'text-destructive',
};

// surface: 'nested' saat kartu berada di dalam kartu bento (papan, dashboard),
// 'card' saat langsung di atas kanvas (tampilan grid) supaya tidak tenggelam di latar alabaster.
const SURFACE = {
  nested: 'bg-nested hover:bg-card hover:ring-border',
  card: 'bg-card shadow-card hover:ring-border',
};

export function TaskCard({ task, readOnly = false, onEdit, onDelete, onReminder, compact = false, surface = 'nested' }) {
  const due = deadlineInfo(task.dueDate, task.status);
  const done = task.status === 'selesai';
  const locked = task.source && task.source !== 'manual';
  const overdue = due.tone === 'error';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-lg p-4 ring-1 ring-transparent transition-[background-color,box-shadow] duration-200',
        SURFACE[surface],
        overdue && 'ring-destructive/30 hover:ring-destructive/50',
        compact && 'gap-2 p-3.5',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-caption text-muted-foreground">
            {task.course?.dayOfWeek ? `${task.course.dayOfWeek} · ` : ''}
            {task.course?.courseName}
          </p>
          <h3 className={cn('mt-0.5 text-[15px] leading-5 font-semibold break-words', done && 'text-muted-foreground line-through')}>
            {task.title}
          </h3>
        </div>
        {!readOnly && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-1" aria-label="Aksi tugas">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-lg shadow-floating">
              {locked ? (
                <DropdownMenuLabel className="flex items-center gap-1.5 text-caption font-normal text-muted-foreground">
                  <Lock className="size-3" /> Dari Admin: hanya status & pengingat
                </DropdownMenuLabel>
              ) : (
                <DropdownMenuItem onClick={() => onEdit?.(task)}>
                  <Pencil /> Edit tugas
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onReminder?.(task)}>
                <BellRing /> Atur pengingat
              </DropdownMenuItem>
              {!locked && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => onDelete?.(task)}>
                    <Trash2 /> Hapus
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {!compact && task.description && (
        <p className="line-clamp-2 text-muted-foreground whitespace-pre-line">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        <StatusSelect task={task} readOnly={readOnly} />
        <SourcePill source={task.source} />
        <TypePill type={task.taskType} />
        {!compact && <PriorityPill priority={task.priority} />}
      </div>

      <div className={cn('flex items-center gap-1.5 text-caption', TONE[due.tone])}>
        <CalendarClock className="size-3.5" />
        <span>{due.text}</span>
        {task._count?.reminders > 0 && (
          <span className="ml-auto inline-flex items-center gap-1 text-muted-foreground" title="Jumlah pengingat">
            <BellRing className="size-3.5" /> {task._count.reminders}
          </span>
        )}
      </div>
    </motion.article>
  );
}
