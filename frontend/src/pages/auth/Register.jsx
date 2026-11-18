import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/common/Field';
import { registerSchema } from '@/lib/schemas';
import { applyFieldErrors, errorMessage } from '@/lib/api';
import { homeFor, useRegister } from '@/hooks/useAuth';
import { welcomeIsland } from '@/store/islandStore';
import { GoogleButton, OrDivider } from '@/components/auth/GoogleButton';
import { cn } from '@/lib/utils';

const RULES = [
  { test: (v) => v.length >= 8, label: '8+ karakter' },
  { test: (v) => /[A-Z]/.test(v), label: 'Huruf besar' },
  { test: (v) => /[a-z]/.test(v), label: 'Huruf kecil' },
  { test: (v) => /\d/.test(v), label: 'Angka' },
];

export function PasswordRules({ value = '' }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {RULES.map((r) => {
        const ok = r.test(value);
        return (
          <li
            key={r.label}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption',
              ok ? 'bg-mint text-on-mint' : 'bg-nested text-muted-foreground',
            )}
          >
            <Check className={cn('size-3', !ok && 'opacity-30')} /> {r.label}
          </li>
        );
      })}
    </ul>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', nim: '', email: '', password: '', confirm: '' },
  });

  // mutateAsync: tetap selesai walau GuestRoute sudah me-redirect (halaman ini unmount)
  const onSubmit = ({ confirm: _c, ...values }) =>
    registerUser.mutateAsync(values).then(
      (user) => {
        welcomeIsland(user);
        navigate('/dashboard', { replace: true });
      },
      (err) => {
        const msg = errorMessage(err, 'Registrasi gagal');
        if (!applyFieldErrors(err, setError)) {
          if (/email/i.test(msg)) setError('email', { message: msg });
          else if (/nim/i.test(msg)) setError('nim', { message: msg });
        }
        toast.error(msg);
      },
    );

  const onGoogle = ({ user, created, passwordCleared }) => {
    if (passwordCleared) {
      toast.info('Akun ditautkan ke Google. Demi keamanan, password lama dinonaktifkan; buat lagi di Profil jika perlu.', {
        duration: 8000,
      });
    }
    if (created) toast.success('Akun dibuat lewat Google. Satu langkah lagi: isi NIM.');
    else welcomeIsland(user);
    navigate(homeFor(user), { replace: true });
  };

  return (
    <div>
      <h1 className="text-headline-lg">Buat akun</h1>
      <p className="mt-1 text-muted-foreground">Daftar sebagai mahasiswa untuk mulai mencatat tugas.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4" noValidate>
        <Field label="Nama lengkap" htmlFor="name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" placeholder="Nama Lengkap" aria-invalid={!!errors.name} {...register('name')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="NIM" htmlFor="nim" error={errors.nim?.message}>
            <Input id="nim" inputMode="numeric" placeholder="Masukkan NIM" className="font-mono" aria-invalid={!!errors.nim} {...register('nim')} />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" placeholder="nama@kampus.ac.id" aria-invalid={!!errors.email} {...register('email')} />
          </Field>
        </div>
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="new-password" placeholder="Masukkan Password" aria-invalid={!!errors.password} {...register('password')} />
        </Field>
        <PasswordRules value={watch('password')} />
        <Field label="Konfirmasi password" htmlFor="confirm" error={errors.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" placeholder="Konfirmasi Password" aria-invalid={!!errors.confirm} {...register('confirm')} />
        </Field>
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={registerUser.isPending}>
          {registerUser.isPending && <Loader2 className="animate-spin" />} Daftar
        </Button>
      </form>

      <div className="mt-4 grid gap-4">
        <OrDivider />
        <GoogleButton text="signup_with" onSuccess={onGoogle} />
      </div>

      <p className="mt-6 text-center text-muted-foreground">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-semibold text-lavender-deep hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
