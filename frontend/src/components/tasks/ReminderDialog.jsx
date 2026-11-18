import { useState } from 'react';
import { subDays, subHours, isAfter, isBefore } from 'date-fns';
import { BellPlus, BellRing, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Field } from '@/components/common/Field';
import { useAddReminder, useDeleteReminder, useReminders } from '@/hooks/useTasks';
import { fmtDateTime, toLocalInput } from '@/lib/format';
import { errorMessage } from '@/lib/api';
import { island } from '@/store/islandStore';
import { cn } from '@/lib/utils';

const MAX = 3;

export function ReminderDialog({ task, open, onOpenChange }) {
  const { data: reminders, isLoading } = useReminders(open ? task?.id : null);
  const add = useAddReminder(task?.id);
  const remove = useDeleteReminder(task?.id);
  const [preset, setPreset] = useState('h1');
  const [custom, setCustom] = useState('');
  const [message, setMessage] = useState('');

  if (!task) return null;
  const due = new Date(task.dueDate);
  const now = new Date();

  const PRESETS = [
    { id: 'h1', label: 'H-1', at: subDays(due, 1) },
    { id: '3h', label: '3 jam sebelum', at: subHours(due, 3) },
    { id: '1h', label: '1 jam sebelum', at: subHours(due, 1) },
    { id: 'custom', label: 'Waktu kustom', at: custom ? new Date(custom) : null },
  ];
  const selected = PRESETS.find((p) => p.id === preset);
  const valid = selected?.at && isAfter(selected.at, now) && !isAfter(selected.at, due);
  const full = (reminders?.length ?? 0) >= MAX;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    add.mutate(
      { remindAt: selected.at.toISOString(), message: message.trim() || null },
      {
        onSuccess: () => {
          island({
            kind: 'reminder-set',
            title: 'Pengingat disetel',
            description: `${fmtDateTime(selected.at)} · ${task.title}`,
          });
          setMessage('');
        },
        onError: (err) => toast.error(errorMessage(err, 'Gagal menyimpan pengingat')),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-headline-md">Pengingat tugas</DialogTitle>
          <DialogDescription>
            {task.title} · tenggat {fmtDateTime(due)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          <p className="text-caption text-muted-foreground">
            Pengingat aktif ({reminders?.length ?? 0}/{MAX})
          </p>
          {isLoading ? (
            <Skeleton className="h-14 rounded-lg" />
          ) : reminders?.length ? (
            <ul className="grid gap-2">
              {reminders.map((r) => (
                <li key={r.id} className="flex items-center gap-3 rounded-lg bg-nested p-3">
                  <div className={cn('grid size-9 place-items-center rounded-md', r.isSent ? 'bg-mint text-on-mint' : 'bg-cream text-on-cream')}>
                    {r.isSent ? <CheckCircle2 className="size-4" /> : <BellRing className="size-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{fmtDateTime(r.remindAt)}</p>
                    <p className="truncate text-caption text-muted-foreground">{r.isSent ? 'Sudah terkirim' : r.message || 'Menunggu waktu pengingat'}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Hapus pengingat"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(r.id, { onError: (err) => toast.error(errorMessage(err)) })}
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg bg-nested p-3 text-muted-foreground">Belum ada pengingat untuk tugas ini.</p>
          )}
        </div>

        {task.status === 'selesai' ? (
          <p className="rounded-lg bg-mint p-3 text-on-mint">Tugas sudah selesai — pengingat tidak diperlukan.</p>
        ) : full ? (
          <p className="rounded-lg bg-cream p-3 text-on-cream">Maksimal {MAX} pengingat per tugas. Hapus salah satu untuk menambah.</p>
        ) : !isBefore(now, due) ? (
          <p className="rounded-lg bg-error-container p-3 text-on-error-container">Tenggat sudah lewat, pengingat tidak bisa ditambahkan.</p>
        ) : (
          <form onSubmit={submit} className="grid gap-3 border-t border-border-subtle pt-4">
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((p) => {
                const disabled = p.id !== 'custom' && !(isAfter(p.at, now));
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setPreset(p.id)}
                    aria-pressed={preset === p.id}
                    className={cn(
                      'rounded-md border p-3 text-left transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40',
                      preset === p.id ? 'border-lavender-deep bg-lavender/40' : 'border-border hover:bg-nested',
                    )}
                  >
                    <p className="font-semibold">{p.label}</p>
                    <p className="text-caption text-muted-foreground">
                      {p.id === 'custom' ? 'Pilih sendiri' : disabled ? 'Sudah lewat' : fmtDateTime(p.at)}
                    </p>
                  </button>
                );
              })}
            </div>
            {preset === 'custom' && (
              <Field label="Waktu pengingat" htmlFor="custom-at">
                <Input
                  id="custom-at"
                  type="datetime-local"
                  value={custom}
                  min={toLocalInput(now)}
                  max={toLocalInput(due)}
                  onChange={(e) => setCustom(e.target.value)}
                />
              </Field>
            )}
            <Field label="Pesan (opsional)" htmlFor="msg">
              <Input id="msg" maxLength={255} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ingatkan teman kelompok kumpul bahan" />
            </Field>
            {selected?.at && !valid && (
              <p className="text-caption text-destructive">Waktu pengingat harus setelah sekarang dan sebelum tenggat.</p>
            )}
            <Button type="submit" disabled={!valid || add.isPending}>
              {add.isPending ? <Loader2 className="animate-spin" /> : <BellPlus />} Simpan pengingat
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
