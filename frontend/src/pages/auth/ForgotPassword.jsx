import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/common/Field';
import { OtpPasswordFields } from '@/components/auth/OtpPasswordFields';
import { forgotEmailSchema, otpPasswordSchema } from '@/lib/schemas';
import { applyFieldErrors, errorMessage } from '@/lib/api';
import { useForgotPassword, useResetPassword } from '@/hooks/useAuth';
import { useCountdown } from '@/hooks/useCountdown';

const RESEND_SEC = 60;

// Lupa password dari halaman Login: (1) isi email → (2) kode OTP + password baru
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(null);
  const [left, startCountdown] = useCountdown();
  const forgot = useForgotPassword();
  const reset = useResetPassword();

  const emailForm = useForm({ resolver: zodResolver(forgotEmailSchema), defaultValues: { email: '' } });
  const codeForm = useForm({
    resolver: zodResolver(otpPasswordSchema),
    defaultValues: { code: '', newPassword: '', confirm: '' },
  });

  const sendCode = (address) =>
    forgot.mutate(address, {
      onSuccess: ({ message }) => {
        setEmail(address);
        startCountdown(RESEND_SEC);
        toast.success(message);
      },
      onError: (err) => toast.error(errorMessage(err, 'Gagal mengirim kode')),
    });

  const onReset = ({ code, newPassword }) =>
    reset.mutate(
      { email, code, newPassword },
      {
        onSuccess: ({ message }) => {
          toast.success(message);
          navigate('/login', { replace: true });
        },
        onError: (err) => {
          if (!applyFieldErrors(err, codeForm.setError)) toast.error(errorMessage(err, 'Gagal mengatur password'));
        },
      },
    );

  if (!email) {
    const { register, handleSubmit, formState: { errors } } = emailForm;
    return (
      <div>
        <h1 className="text-headline-lg">Lupa password</h1>
        <p className="mt-1 text-muted-foreground">Masukkan email akunmu. Kami kirim kode 6 digit untuk membuat password baru.</p>
        <form onSubmit={handleSubmit(({ email: e }) => sendCode(e.trim().toLowerCase()))} className="mt-6 grid gap-4" noValidate>
          <Field label="Email" htmlFor="fp-email" error={errors.email?.message}>
            <Input
              id="fp-email"
              type="email"
              autoComplete="email"
              placeholder="nama@gmail.com"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </Field>
          <Button type="submit" size="lg" className="mt-2 w-full" disabled={forgot.isPending}>
            {forgot.isPending && <Loader2 className="animate-spin" />} Kirim kode
          </Button>
        </form>
        <BackToLogin />
      </div>
    );
  }

  return (
    <div>
      <div className="grid size-12 place-items-center rounded-lg bg-mint text-on-pastel">
        <MailCheck className="size-6" />
      </div>
      <h1 className="mt-4 text-headline-lg">Cek email kamu</h1>
      <p className="mt-1 text-muted-foreground">
        Jika <b className="text-foreground">{email}</b> terdaftar, kode 6 digit sudah dikirim. Kode berlaku 10 menit.
      </p>
      <form onSubmit={codeForm.handleSubmit(onReset)} className="mt-6 grid gap-4" noValidate>
        <OtpPasswordFields form={codeForm} idPrefix="fp" />
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={reset.isPending}>
          {reset.isPending && <Loader2 className="animate-spin" />} Simpan password baru
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-caption">
        <button
          type="button"
          onClick={() => {
            setEmail(null);
            codeForm.reset();
          }}
          className="font-semibold text-muted-foreground hover:text-foreground"
        >
          Ganti email
        </button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={left > 0 || forgot.isPending}
          onClick={() => sendCode(email)}
        >
          {forgot.isPending && <Loader2 className="animate-spin" />}
          {left > 0 ? `Kirim ulang (${left} d)` : 'Kirim ulang kode'}
        </Button>
      </div>
      <BackToLogin />
    </div>
  );
}

function BackToLogin() {
  return (
    <p className="mt-6 text-center">
      <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-lavender-deep hover:underline">
        <ArrowLeft className="size-4" /> Kembali ke halaman masuk
      </Link>
    </p>
  );
}
