import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarClock, ClipboardList, MoreHorizontal, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { PriorityPill, TypePill } from '@/components/common/Pills';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { useAdminTasks, useDeleteAdminTask } from '@/hooks/useAdmin';
import { deadlineInfo } from '@/lib/format';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

const TONE = { muted: 'text-muted-foreground', warning: 'text-on-cream', error: 'text-destructive' };

export default function AdminTasksPage() {
  const { data: tasks = [], isLoading, error } = useAdminTasks();
  const remove = useDeleteAdminTask();
  const [form, setForm] = useState({ open: false, task: null });
  const [del, setDel] = useState(null);

  return (
    <>
      <PageHeader
        title="Tugas untuk semua mahasiswa"
        description="Tugas yang dibuat di sini langsung muncul di dashboard setiap mahasiswa, termasuk mahasiswa yang mendaftar kemudian."
        actions={
          <Button onClick={() => setForm({ open: true, task: null })}>
            <Plus /> Bagikan tugas
          </Button>
        }
      />

      {error ? (
        <div className="bento text-destructive">{errorMessage(error)}</div>
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl bg-card shadow-card" />
          ))}
        </div>
      ) : !tasks.length ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada tugas yang dibagikan"
          description="Bagikan tugas seperti UTS, praktikum, atau pengumuman deadline ke seluruh mahasiswa."
          className="bg-card shadow-card"
          action={
            <Button onClick={() => setForm({ open: true, task: null })}>
              <Plus /> Bagikan tugas
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {tasks.map((t) => {
              const due = deadlineInfo(t.dueDate, 'belum_dikerjakan');
              const pct = t.assigned ? Math.round((t.done / t.assigned) * 100) : 0;
              return (
                <motion.article
                  key={t.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="bento flex min-w-0 flex-col gap-3 p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-caption text-muted-foreground">
                        {t.course.dayOfWeek ? `${t.course.dayOfWeek} · ` : ''}
                        {t.course.courseName}
                      </p>
                      <h3 className="mt-0.5 text-[15px] leading-5 font-semibold break-words">{t.title}</h3>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-1" aria-label="Aksi tugas">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-lg shadow-floating">
                        <DropdownMenuItem onClick={() => setForm({ open: true, task: t })}>
                          <Pencil /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setDel(t)}>
                          <Trash2 /> Hapus
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {t.description && <p className="line-clamp-2 whitespace-pre-line text-muted-foreground">{t.description}</p>}
                  <div className="flex flex-wrap gap-1.5">
                    <TypePill type={t.taskType} />
                    <PriorityPill priority={t.priority} />
                  </div>
                  <div className={cn('flex items-center gap-1.5 text-caption', TONE[due.tone])}>
                    <CalendarClock className="size-3.5" /> {due.text}
                  </div>
                  <div className="mt-auto rounded-lg bg-nested p-3">
                    <div className="mb-1.5 flex items-center justify-between text-caption">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Users className="size-3.5" /> Diterima {t.assigned} mahasiswa
                      </span>
                      <span className="font-mono">{t.done} selesai</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-card">
                      <div className="h-full rounded-full bg-lavender-deep" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <TaskFormDialog mode="admin" open={form.open} task={form.task} onOpenChange={(open) => setForm((s) => ({ ...s, open }))} />
      <ConfirmDelete
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Hapus tugas ini?"
        description={`“${del?.title ?? ''}” akan dihapus dari akun ${del?.assigned ?? 0} mahasiswa beserta status dan pengingatnya.`}
        onConfirm={() =>
          remove.mutate(del.id, {
            onSuccess: () => toast.success('Tugas dihapus dari semua mahasiswa'),
            onError: (err) => toast.error(errorMessage(err)),
          })
        }
      />
    </>
  );
}
