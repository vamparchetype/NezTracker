import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addDays, setHours, setMinutes } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field } from '@/components/common/Field';
import { CourseSelect } from '@/components/common/CourseSelect';
import { taskSchema } from '@/lib/schemas';
import { PRIORITY, STATUS, STATUS_ORDER, TASK_TYPE } from '@/lib/constants';
import { fmtDateTime, toLocalInput } from '@/lib/format';
import { island } from '@/store/islandStore';
import { applyFieldErrors, errorMessage } from '@/lib/api';
import { useSaveTask } from '@/hooks/useTasks';
import { useSaveAdminTask } from '@/hooks/useAdmin';
import { cn } from '@/lib/utils';

const defaultDue = () => toLocalInput(setMinutes(setHours(addDays(new Date(), 7), 23), 59));

const empty = (courseId) => ({
  courseId: courseId ? String(courseId) : '',
  title: '',
  description: '',
  taskType: 'individu',
  priority: 'sedang',
  status: 'belum_dikerjakan',
  dueDate: defaultDue(),
});

function Segmented({ value, onChange, options }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-nested p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={cn(
            'h-9 rounded-full px-2 text-[13px] font-semibold transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            value === v ? 'bg-card text-foreground shadow-card' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// mode "admin": tugas untuk semua mahasiswa (tanpa status; status milik tiap mahasiswa)
export function TaskFormDialog({ open, onOpenChange, task, defaultCourseId, mode = 'student' }) {
  const isAdmin = mode === 'admin';
  const saveStudent = useSaveTask();
  const saveAdmin = useSaveAdminTask();
  const save = isAdmin ? saveAdmin : saveStudent;
  const editing = !!task;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(taskSchema), defaultValues: empty(defaultCourseId) });

  useEffect(() => {
    if (!open) return;
    reset(
      task
        ? {
            courseId: String(task.courseId),
            title: task.title,
            description: task.description ?? '',
            taskType: task.taskType,
            priority: task.priority,
            status: task.status ?? 'belum_dikerjakan',
            dueDate: toLocalInput(task.dueDate),
          }
        : empty(defaultCourseId),
    );
  }, [open, task, defaultCourseId, reset]);

  const onSubmit = ({ status, ...v }) => {
    const body = {
      ...v,
      ...(isAdmin ? {} : { status }),
      description: v.description || null,
      dueDate: new Date(v.dueDate).toISOString(),
    };
    save.mutate(editing ? { id: task.id, ...body } : body, {
      onSuccess: (saved) => {
        if (editing) {
          toast.success(isAdmin ? 'Tugas diperbarui untuk semua mahasiswa' : 'Tugas diperbarui');
        } else {
          island({
            kind: 'task',
            title: isAdmin ? `Tugas dibagikan ke ${saved?.assigned ?? 0} mahasiswa` : 'Tugas ditambahkan',
            description: `${body.title} · tenggat ${fmtDateTime(body.dueDate)}`,
          });
        }
        onOpenChange(false);
      },
      onError: (err) => {
        applyFieldErrors(err, setError);
        toast.error(errorMessage(err, 'Gagal menyimpan tugas'));
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-headline-md">
            {isAdmin ? (editing ? 'Edit tugas untuk semua mahasiswa' : 'Bagikan tugas ke semua mahasiswa') : editing ? 'Edit tugas' : 'Tambah tugas baru'}
          </DialogTitle>
          <DialogDescription>
            {isAdmin
              ? 'Tugas langsung muncul di dashboard setiap mahasiswa. Mahasiswa hanya bisa mengubah status & pengingat.'
              : 'Pilih mata kuliah lalu isi detail tugasnya.'}
          </DialogDescription>
        </DialogHeader>

        <form id="task-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <Field label="Mata kuliah" error={errors.courseId?.message}>
            <Controller
              control={control}
              name="courseId"
              render={({ field }) => (
                <CourseSelect value={field.value} onChange={field.onChange} invalid={!!errors.courseId} />
              )}
            />
          </Field>

          <Field label="Judul tugas" htmlFor="title" error={errors.title?.message}>
            <Input id="title" placeholder="Masukkan Judul Tugas" aria-invalid={!!errors.title} {...register('title')} />
          </Field>

          <Field label="Deskripsi / catatan" htmlFor="description" error={errors.description?.message} hint="Opsional">
            <Textarea
              id="description"
              rows={3}
              placeholder="Bagian saya: slide presentasi dan kesimpulan"
              {...register('description')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Jenis tugas">
              <Controller
                control={control}
                name="taskType"
                render={({ field }) => (
                  <Segmented value={field.value} onChange={field.onChange} options={Object.entries(TASK_TYPE).map(([k, v]) => [k, v.label])} />
                )}
              />
            </Field>
            <Field label="Prioritas">
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <Segmented value={field.value} onChange={field.onChange} options={Object.entries(PRIORITY).map(([k, v]) => [k, v.label])} />
                )}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tenggat (deadline)" htmlFor="dueDate" error={errors.dueDate?.message}>
              <Input id="dueDate" type="datetime-local" aria-invalid={!!errors.dueDate} {...register('dueDate')} />
            </Field>
            {!isAdmin && <Field label="Status">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg">
                      {STATUS_ORDER.map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS[s].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>}
          </div>
        </form>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" form="task-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} {editing ? 'Simpan perubahan' : 'Tambah tugas'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
