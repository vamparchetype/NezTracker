import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/common/Field';
import { completeProfileSchema } from '@/lib/schemas';
import { applyFieldErrors, errorMessage } from '@/lib/api';
import { useLogout } from '@/hooks/useAuth';
import { useUpdateProfile } from '@/hooks/useProfile';
import { useAuthStore } from '@/store/authStore';
import { welcomeIsland } from '@/store/islandStore';

// Mahasiswa yang daftar lewat Google wajib mengisi NIM sekali sebelum memakai aplikasi
export default function CompleteProfilePage() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const update = useUpdateProfile();
  const logout = useLogout();
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: { nim: '' },
  });

  // mutateAsync: tetap selesai walau NeedsNimRoute sudah me-redirect (halaman ini unmount)
  const onSubmit = ({ nim }) =>
    update.mutateAsync({ nim }).then(
      () => {
        welcomeIsland(user);
        navigate('/dashboard', { replace: true });
      },
      (err) => {
        const msg = errorMessage(err, 'Gagal menyimpan NIM');
        if (!applyFieldErrors(err, setError)) setError('nim', { message: msg });
      },
    );

  return (
    <div>
      <h1 className="text-headline-lg">Satu langkah lagi, {user.name.split(' ')[0]} 👋</h1>
      <p className="mt-1 text-muted-foreground">
        Akunmu sudah dibuat dengan <b className="text-foreground">{user.email}</b>. Isi NIM agar tugasmu tercatat sebagai mahasiswa.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4" noValidate>
        <Field label="NIM" htmlFor="cp-nim" error={errors.nim?.message}>
          <Input
            id="cp-nim"
            inputMode="numeric"
            autoFocus
            placeholder="Masukkan NIM"
            className="font-mono"
            aria-invalid={!!errors.nim}
            {...register('nim')}
          />
        </Field>
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={update.isPending}>
          {update.isPending && <Loader2 className="animate-spin" />} Lanjut
        </Button>
      </form>
      <p className="mt-6 text-center">
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="text-caption font-semibold text-muted-foreground hover:text-foreground"
        >
          Keluar
        </button>
      </p>
    </div>
  );
}
