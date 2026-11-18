import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Check, KeyRound, Loader2, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field } from '@/components/common/Field';
import { PageHeader } from '@/components/common/PageHeader';
import { UserAvatar } from '@/components/common/UserAvatar';
import { OtpPasswordFields } from '@/components/auth/OtpPasswordFields';
import { PasswordRules } from '@/pages/auth/Register';
import { otpPasswordSchema, passwordChangeSchema, profileSchema } from '@/lib/schemas';
import { applyFieldErrors, errorMessage, maskEmail, retryAfterSec } from '@/lib/api';
import { fmtDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  useChangePassword,
  useOtpPassword,
  useProfile,
  useRemoveAvatar,
  useSendPasswordOtp,
  useUpdateProfile,
  useUploadAvatar,
} from '@/hooks/useProfile';
import { useCountdown } from '@/hooks/useCountdown';
import { useAuthStore } from '@/store/authStore';

const MAX_SIZE = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Judul card: ikon pastel + judul + deskripsi
function CardHeader({ icon: Icon, tone, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className={cn('grid size-10 shrink-0 place-items-center rounded-md text-on-pastel', tone)}>
        <Icon className="size-5" />
      </div>
      <div>
        <h2 className="text-headline-md">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function AvatarCard({ user, className }) {
  const input = useRef(null);
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error('Format foto harus JPG, PNG, atau WEBP');
    if (file.size > MAX_SIZE) return toast.error('Ukuran foto maksimal 2 MB');
    upload.mutate(file, {
      onSuccess: () => toast.success('Foto profil diperbarui'),
      onError: (err) => toast.error(errorMessage(err, 'Upload gagal')),
    });
  };

  return (
    <section className={cn('bento flex flex-col items-center justify-center gap-4 text-center', className)}>
      <div className="relative">
        <UserAvatar user={user} className="size-28 text-2xl" />
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={upload.isPending}
          className="absolute right-0 bottom-0 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-floating outline-none hover:bg-primary-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label="Ganti foto profil"
        >
          {upload.isPending ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
        </button>
        <input ref={input} type="file" accept={TYPES.join(',')} className="hidden" onChange={onFile} />
      </div>
      <div className="min-w-0 max-w-full">
        <p className="text-headline-md break-words">{user.name}</p>
        {user.nim && <p className="font-mono text-[12px] text-muted-foreground">{user.nim}</p>}
        <p className="truncate text-muted-foreground">{user.email}</p>
      </div>
      <div className="grid w-full grid-cols-2 gap-2">
        <div className="bento-nested">
          <p className="text-caption text-muted-foreground">Bergabung</p>
          <p className="font-semibold">{fmtDate(user.createdAt)}</p>
        </div>
        <div className="bento-nested">
          <p className="text-caption text-muted-foreground">{user.role === 'admin' ? 'Peran' : 'Total tugas'}</p>
          <p className="font-semibold">{user.role === 'admin' ? 'Administrator' : (user.taskCount ?? 0)}</p>
        </div>
      </div>
      <p className="text-caption text-muted-foreground">JPG, PNG, atau WEBP · maks 2 MB</p>
      {user.avatarUrl && (
        <Button variant="ghost" size="sm" onClick={() => remove.mutate()} disabled={remove.isPending}>
          <Trash2 /> Hapus foto
        </Button>
      )}
    </section>
  );
}

function ProfileForm({ user, className }) {
  const isAdmin = user.role === 'admin';
  // Email tidak bisa diubah dari Profil (hanya admin lewat halaman Pengguna)
  const schema = isAdmin ? profileSchema.omit({ nim: true, email: true }) : profileSchema.omit({ email: true });
  const update = useUpdateProfile();
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user.name, ...(isAdmin ? {} : { nim: user.nim ?? '' }) },
  });

  useEffect(() => {
    reset({ name: user.name, ...(isAdmin ? {} : { nim: user.nim ?? '' }) });
  }, [user.name, user.nim, isAdmin, reset]);

  const onSubmit = (values) =>
    update.mutate(values, {
      onSuccess: () => toast.success('Profil disimpan'),
      onError: (err) => {
        const msg = errorMessage(err, 'Gagal menyimpan profil');
        if (!applyFieldErrors(err, setError) && /nim/i.test(msg)) setError('nim', { message: msg });
        toast.error(msg);
      },
    });

  return (
    <section className={cn('bento flex flex-col', className)}>
      <CardHeader
        icon={UserRound}
        tone="bg-lavender"
        title="Informasi akun"
        description={isAdmin ? 'Nama dan email.' : 'Nama, NIM, dan email.'}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4" noValidate>
        <Field label="Nama lengkap" htmlFor="p-name" error={errors.name?.message}>
          <Input id="p-name" aria-invalid={!!errors.name} {...register('name')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {!isAdmin && (
            <Field label="NIM" htmlFor="p-nim" error={errors.nim?.message}>
              <Input id="p-nim" className="font-mono" aria-invalid={!!errors.nim} {...register('nim')} />
            </Field>
          )}
          <Field
            label="Email"
            htmlFor="p-email"
            hint="Email tidak bisa diubah. Hubungi admin jika perlu menggantinya."
            className={isAdmin ? 'sm:col-span-2' : ''}
          >
            <Input id="p-email" type="email" value={user.email ?? ''} disabled readOnly aria-readonly="true" />
          </Field>
        </div>
        <div className="mt-auto flex justify-end pt-2">
          <Button type="submit" disabled={!isDirty || update.isPending}>
            {update.isPending && <Loader2 className="animate-spin" />} Simpan perubahan
          </Button>
        </div>
      </form>
    </section>
  );
}

// Logo "G" Google untuk status metode masuk
function GoogleMark({ className }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function MethodRow({ icon, label, active, on, off }) {
  return (
    <li className="bento-nested flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-card">{icon}</span>
      <span className="min-w-0 flex-1 font-semibold">{label}</span>
      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-caption',
          active ? 'bg-mint text-on-mint' : 'bg-card text-muted-foreground',
        )}
      >
        {active && <Check className="size-3" />} {active ? on : off}
      </span>
    </li>
  );
}

function LoginMethodsCard({ user, className }) {
  return (
    <section className={cn('bento flex flex-col', className)}>
      <CardHeader icon={ShieldCheck} tone="bg-mint" title="Metode masuk" description="Cara kamu masuk ke akun ini." />
      <ul className="grid gap-2">
        <MethodRow
          icon={<GoogleMark className="size-5" />}
          label="Google"
          active={user.googleLinked}
          on="Terhubung"
          off="Belum terhubung"
        />
        <MethodRow
          icon={<KeyRound className="size-4 text-muted-foreground" />}
          label="Password"
          active={user.hasPassword}
          on="Sudah dibuat"
          off="Belum dibuat"
        />
      </ul>
      <p className="mt-auto pt-4 text-caption text-muted-foreground">
        {user.googleLinked
          ? 'Gunakan tombol Google di halaman masuk untuk masuk tanpa password.'
          : `Masuk dengan Google memakai ${user.email} untuk menautkan akun ini.`}
      </p>
    </section>
  );
}

// Dialog kode OTP: kirim kode ke email akun saat dibuka, lalu atur password baru
function OtpPasswordDialog({ open, onOpenChange, user, creating }) {
  const send = useSendPasswordOtp();
  const save = useOtpPassword();
  const [left, startCountdown] = useCountdown();
  const [sentTo, setSentTo] = useState(null);
  const requested = useRef(false);
  const form = useForm({
    resolver: zodResolver(otpPasswordSchema),
    defaultValues: { code: '', newPassword: '', confirm: '' },
  });

  const sendCode = () =>
    send.mutate(undefined, {
      onSuccess: (d) => {
        setSentTo(d.email);
        startCountdown(d.cooldownSec);
      },
      onError: (err) => {
        const wait = retryAfterSec(err);
        if (wait) {
          // Kode sebelumnya belum lewat jeda kirim ulang dan masih berlaku
          setSentTo(maskEmail(user.email));
          startCountdown(wait);
          toast.info(`Kode sebelumnya masih berlaku. Kirim ulang dalam ${wait} detik.`);
        } else {
          toast.error(errorMessage(err, 'Gagal mengirim kode'));
        }
      },
    });

  useEffect(() => {
    if (open && !requested.current) {
      requested.current = true;
      sendCode();
    }
    if (!open) {
      requested.current = false;
      setSentTo(null);
      form.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = ({ code, newPassword }) =>
    save.mutate(
      { code, newPassword },
      {
        onSuccess: () => {
          toast.success(creating ? 'Password dibuat. Sekarang kamu bisa masuk dengan password juga.' : 'Password berhasil diatur ulang.');
          onOpenChange(false);
        },
        onError: (err) => {
          if (!applyFieldErrors(err, form.setError)) toast.error(errorMessage(err, 'Gagal menyimpan password'));
        },
      },
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{creating ? 'Buat password' : 'Atur ulang password'}</DialogTitle>
          <DialogDescription>
            {sentTo ? (
              <>
                Kode 6 digit dikirim ke <b className="text-foreground">{sentTo}</b>. Berlaku 10 menit. Periksa juga folder spam.
              </>
            ) : (
              'Mengirim kode ke emailmu…'
            )}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <OtpPasswordFields form={form} idPrefix="pp" />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" disabled={left > 0 || send.isPending} onClick={sendCode}>
              {send.isPending && <Loader2 className="animate-spin" />}
              {left > 0 ? `Kirim ulang (${left} d)` : 'Kirim ulang kode'}
            </Button>
            <Button type="submit" disabled={save.isPending || !sentTo}>
              {save.isPending && <Loader2 className="animate-spin" />} Simpan password
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PasswordCard({ user, className }) {
  const [otpOpen, setOtpOpen] = useState(false);
  const change = useChangePassword();
  const { register, handleSubmit, reset, watch, setError, formState: { errors } } = useForm({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });
  const creating = !user.hasPassword;

  const onSubmit = ({ confirm: _c, ...values }) =>
    change.mutate(values, {
      onSuccess: () => {
        toast.success('Password berhasil diganti. Sesi di perangkat lain telah dikeluarkan.');
        reset();
      },
      onError: (err) => {
        applyFieldErrors(err, setError);
        toast.error(errorMessage(err, 'Gagal mengganti password'));
      },
    });

  const dialog = <OtpPasswordDialog open={otpOpen} onOpenChange={setOtpOpen} user={user} creating={creating} />;

  // Akun dari Google belum punya password: buat lewat kode email
  if (creating) {
    return (
      <section className={cn('bento flex flex-col', className)}>
        <CardHeader
          icon={KeyRound}
          tone="bg-cream"
          title="Buat password"
          description="Akunmu masuk lewat Google dan belum punya password."
        />
        <p className="text-muted-foreground">
          Buat password agar kamu juga bisa masuk dengan email atau NIM. Kami kirim kode verifikasi ke emailmu dulu untuk memastikan
          ini benar-benar kamu.
        </p>
        <div className="mt-auto flex justify-end pt-6">
          <Button onClick={() => setOtpOpen(true)}>Kirim kode ke {maskEmail(user.email)}</Button>
        </div>
        {dialog}
      </section>
    );
  }

  return (
    <section className={cn('bento flex flex-col', className)}>
      <CardHeader
        icon={KeyRound}
        tone="bg-cream"
        title="Ganti password"
        description="Gunakan kombinasi huruf besar, huruf kecil, dan angka."
      />
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4" noValidate>
        <Field label="Password lama" htmlFor="cur" error={errors.currentPassword?.message}>
          <Input id="cur" type="password" autoComplete="current-password" aria-invalid={!!errors.currentPassword} {...register('currentPassword')} />
        </Field>
        <div className="-mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setOtpOpen(true)}
            className="text-caption font-semibold text-lavender-deep hover:underline"
          >
            Lupa password lama?
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password baru" htmlFor="new" error={errors.newPassword?.message}>
            <Input id="new" type="password" autoComplete="new-password" aria-invalid={!!errors.newPassword} {...register('newPassword')} />
          </Field>
          <Field label="Konfirmasi password baru" htmlFor="conf" error={errors.confirm?.message}>
            <Input id="conf" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register('confirm')} />
          </Field>
        </div>
        <PasswordRules value={watch('newPassword')} />
        <div className="mt-auto flex justify-end pt-2">
          <Button type="submit" disabled={change.isPending}>
            {change.isPending && <Loader2 className="animate-spin" />} Ganti password
          </Button>
        </div>
      </form>
      {dialog}
    </section>
  );
}

export default function ProfilePage() {
  const authUser = useAuthStore((s) => s.user);
  const { data } = useProfile();
  const user = { ...authUser, ...(data ?? {}) };

  return (
    <>
      <PageHeader title="Profil akun" description="Kelola informasi akun, foto profil, dan keamanan." />
      {/* Dua baris; card dalam satu baris otomatis sama tinggi (grid stretch) */}
      <div className="grid gap-4 md:gap-6 lg:grid-cols-12">
        <AvatarCard user={user} className="lg:col-span-4" />
        <ProfileForm user={user} className="lg:col-span-8" />
        <LoginMethodsCard user={user} className="lg:col-span-4" />
        <PasswordCard user={user} className="lg:col-span-8" />
      </div>
    </>
  );
}
