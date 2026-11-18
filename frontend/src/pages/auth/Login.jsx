import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/common/Field';
import { GoogleButton, OrDivider } from '@/components/auth/GoogleButton';
import { loginSchema } from '@/lib/schemas';
import { errorMessage } from '@/lib/api';
import { homeFor, useLogin } from '@/hooks/useAuth';
import { welcomeIsland } from '@/store/islandStore';

// Satu form untuk mahasiswa & admin; peran ditentukan backend dari akun
export default function LoginPage() {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const finish = (user) => {
    welcomeIsland(user);
    const from = location.state?.from;
    // Kembali ke halaman asal hanya jika sesuai peran
    const allowed = from && (user.role === 'admin' ? from.startsWith('/admin') : !from.startsWith('/admin'));
    const target = allowed ? from : homeFor(user);
    navigate(target, { replace: true });
  };

  // mutateAsync: tetap selesai walau GuestRoute sudah me-redirect (halaman ini unmount)
  const onSubmit = (values) =>
    login.mutateAsync(values).then(finish, (err) => toast.error(errorMessage(err, 'Login gagal')));

  const onGoogle = ({ user, created, passwordCleared }) => {
    if (passwordCleared) {
      toast.info('Akun ditautkan ke Google. Demi keamanan, password lama dinonaktifkan; buat lagi di Profil jika perlu.', {
        duration: 8000,
      });
    }
    if (created) {
      toast.success('Akun dibuat lewat Google. Satu langkah lagi: isi NIM.');
      navigate(homeFor(user), { replace: true });
      return;
    }
    finish(user);
  };

  return (
    <div>
      <h1 className="text-headline-lg">Masuk</h1>
      <p className="mt-1 text-muted-foreground">Lanjutkan memantau tugas kuliahmu.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4" noValidate>
        <Field label="Email atau NIM" htmlFor="identifier" error={errors.identifier?.message}>
          <Input
            id="identifier"
            autoComplete="username"
            placeholder="Masukkan Email atau NIM"
            aria-invalid={!!errors.identifier}
            {...register('identifier')}
          />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <div className="relative">
            <Input
              id="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan Password"
              className="pr-11"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
              aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="-mt-2 flex justify-end">
          <Link to="/lupa-password" className="text-caption font-semibold text-lavender-deep hover:underline">
            Lupa password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>
          {login.isPending && <Loader2 className="animate-spin" />} Masuk
        </Button>
      </form>

      <div className="mt-4 grid gap-4">
        <OrDivider />
        <GoogleButton text="signin_with" onSuccess={onGoogle} />
      </div>

      <p className="mt-6 text-center text-muted-foreground">
        Belum punya akun?{' '}
        <Link to="/register" className="font-semibold text-lavender-deep hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
