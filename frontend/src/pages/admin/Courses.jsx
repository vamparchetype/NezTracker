import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, Clock, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/common/PageHeader';
import { Field } from '@/components/common/Field';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { useAdminCourses, useDeleteCourse, useSaveCourse } from '@/hooks/useAdmin';
import { courseSchema } from '@/lib/schemas';
import { DAY_ACCENT, DAYS, NO_DAY } from '@/lib/constants';
import { applyFieldErrors, errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

const NONE = 'none';

function CourseDialog({ open, onOpenChange, course }) {
  const save = useSaveCourse();
  const editing = !!course;
  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(courseSchema) });

  useEffect(() => {
    if (open)
      reset({
        courseName: course?.courseName ?? '',
        dayOfWeek: course ? (course.dayOfWeek ?? NONE) : 'Senin',
        startTime: course?.startTime ?? '',
        endTime: course?.endTime ?? '',
      });
  }, [open, course, reset]);

  const onSubmit = (v) => {
    const body = {
      courseName: v.courseName,
      dayOfWeek: v.dayOfWeek === NONE ? null : v.dayOfWeek,
      startTime: v.startTime || null,
      endTime: v.endTime || null,
    };
    save.mutate(editing ? { id: course.id, ...body } : body, {
      onSuccess: () => {
        toast.success(editing ? 'Mata kuliah diperbarui' : 'Mata kuliah ditambahkan');
        onOpenChange(false);
      },
      onError: (err) => {
        applyFieldErrors(err, setError);
        toast.error(errorMessage(err, 'Gagal menyimpan mata kuliah'));
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-headline-md">{editing ? 'Edit mata kuliah' : 'Tambah mata kuliah'}</DialogTitle>
          <DialogDescription>Hari kuliah menentukan di mana mata kuliah tampil pada jadwal mahasiswa.</DialogDescription>
        </DialogHeader>
        <form id="course-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <Field label="Nama mata kuliah" htmlFor="c-name" error={errors.courseName?.message}>
            <Input id="c-name" {...register('courseName')} />
          </Field>
          <Field label="Hari">
            <Controller
              control={control}
              name="dayOfWeek"
              render={({ field }) => (
                <Select value={field.value ?? NONE} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-lg">
                    {DAYS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                    <SelectItem value={NONE}>{NO_DAY}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Jam mulai" htmlFor="c-start" error={errors.startTime?.message}>
              <Input id="c-start" type="time" {...register('startTime')} />
            </Field>
            <Field label="Jam selesai" htmlFor="c-end" error={errors.endTime?.message}>
              <Input id="c-end" type="time" {...register('endTime')} />
            </Field>
          </div>
        </form>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" form="course-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CoursesPage() {
  const { data: courses = [], isLoading, error } = useAdminCourses();
  const remove = useDeleteCourse();
  const [form, setForm] = useState({ open: false, course: null });
  const [del, setDel] = useState(null);

  const groups = [...DAYS, NO_DAY].map((day) => ({ day, items: courses.filter((c) => (c.dayOfWeek ?? NO_DAY) === day) }));

  return (
    <>
      <PageHeader
        title="Mata kuliah"
        description="Kelola jadwal Senin–Kamis. Mata kuliah tanpa hari tetap masuk ke “Tanpa jadwal”."
        actions={
          <Button onClick={() => setForm({ open: true, course: null })}>
            <Plus /> Tambah mata kuliah
          </Button>
        }
      />

      {error ? (
        <div className="bento text-destructive">{errorMessage(error)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3 2xl:grid-cols-5">
          {groups.map(({ day, items }) => (
            <section key={day} className="bento flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <span className={cn('rounded-full px-3 py-1 text-caption font-semibold text-on-pastel', DAY_ACCENT[day])}>{day}</span>
                <span className="font-mono text-[12px] text-muted-foreground">{items.length}</span>
              </div>
              {isLoading ? (
                <div className="h-24 animate-pulse rounded-lg bg-nested" />
              ) : !items.length ? (
                <p className="rounded-lg border border-dashed p-4 text-center text-caption text-muted-foreground">Kosong</p>
              ) : (
                items.map((c) => (
                  <div key={c.id} className="bento-nested flex flex-col gap-2">
                    <div className="flex items-start gap-2">
                      <BookOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <p className="min-w-0 flex-1 font-semibold break-words">{c.courseName}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground">
                      {c.startTime && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="size-3" /> {c.startTime}–{c.endTime}
                        </span>
                      )}
                      <span>{c.taskCount} tugas</span>
                    </div>
                    <div className="flex justify-end gap-1">
                      <Button size="icon-sm" variant="ghost" onClick={() => setForm({ open: true, course: c })} aria-label={`Edit ${c.courseName}`}>
                        <Pencil />
                      </Button>
                      <Button size="icon-sm" variant="ghost" onClick={() => setDel(c)} aria-label={`Hapus ${c.courseName}`}>
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </section>
          ))}
        </div>
      )}

      <CourseDialog open={form.open} course={form.course} onOpenChange={(open) => setForm((s) => ({ ...s, open }))} />
      <ConfirmDelete
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title={`Hapus ${del?.courseName ?? ''}?`}
        description={
          del?.taskCount || del?.adminTaskCount
            ? `Mata kuliah ini masih dipakai ${del.taskCount + del.adminTaskCount} tugas, jadi tidak bisa dihapus.`
            : 'Mata kuliah akan dihapus dari jadwal.'
        }
        onConfirm={() =>
          remove.mutate(del.id, {
            onSuccess: () => toast.success('Mata kuliah dihapus'),
            onError: (err) => toast.error(errorMessage(err, 'Gagal menghapus')),
          })
        }
      />
    </>
  );
}
