import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field } from '@/components/common/Field';
import { userFormSchema } from '@/lib/schemas';
import { applyFieldErrors, errorMessage } from '@/lib/api';
import { useSaveUser } from '@/hooks/useAdmin';
import { useAuthStore } from '@/store/authStore';

export function UserFormDialog({ open, onOpenChange, user }) {
  const editing = !!user;
  const me = useAuthStore((s) => s.user);
  const save = useSaveUser();
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(userFormSchema(editing)) });

  useEffect(() => {
    if (open) {
      reset({
        name: user?.name ?? '',
        email: user?.email ?? '',
        nim: user?.nim ?? '',
        role: user?.role ?? 'user',
        password: '',
      });
    }
  }, [open, user, reset]);

  const role = watch('role');

  const onSubmit = ({ password, nim, ...v }) => {
    const body = {
      ...v,
      nim: v.role === 'admin' ? nim || null : nim,
      ...(password ? { password } : {}),
    };
    save.mutate(editing ? { id: user.id, ...body } : body, {
      onSuccess: () => {
        toast.success(editing ? 'Akun diperbarui' : 'Akun dibuat');
        onOpenChange(false);
      },
      onError: (err) => {
        const msg = errorMessage(err, 'Gagal menyimpan akun');
        if (!applyFieldErrors(err, setError)) {
          if (/email/i.test(msg)) setError('email', { message: msg });
          else if (/nim/i.test(msg)) setError('nim', { message: msg });
        }
        toast.error(msg);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-headline-md">{editing ? 'Edit akun' : 'Tambah akun'}</DialogTitle>
          <DialogDescription>
            {editing ? 'Kosongkan password jika tidak ingin mereset.' : 'Mahasiswa baru otomatis menerima tugas dari Admin yang masih aktif.'}
          </DialogDescription>
        </DialogHeader>
        <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <Field label="Nama lengkap" htmlFor="u-name" error={errors.name?.message}>
            <Input id="u-name" {...register('name')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Peran">
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={editing && user.id === me.id}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg">
                      <SelectItem value="user">Mahasiswa</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field label={role === 'admin' ? 'NIM (opsional)' : 'NIM'} htmlFor="u-nim" error={errors.nim?.message}>
              <Input id="u-nim" className="font-mono" {...register('nim')} />
            </Field>
          </div>
          <Field label="Email" htmlFor="u-email" error={errors.email?.message}>
            <Input id="u-email" type="email" {...register('email')} />
          </Field>
          <Field
            label={editing ? 'Reset password (opsional)' : 'Password'}
            htmlFor="u-pass"
            error={errors.password?.message}
            hint="Minimal 8 karakter, huruf besar, huruf kecil, dan angka"
          >
            <Input id="u-pass" type="password" autoComplete="new-password" {...register('password')} />
          </Field>
        </form>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" form="user-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} {editing ? 'Simpan' : 'Buat akun'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
