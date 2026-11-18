import { useLayoutEffect, useRef, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useGoogleAuth } from '@/hooks/useAuth';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/store/themeStore';

// Tombol hanya tampil jika VITE_GOOGLE_CLIENT_ID diisi (lihat frontend/.env.example)
export const googleEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

/**
 * Tombol resmi Google Identity Services. ID token dikirim ke POST /api/auth/google;
 * sesi tetap memakai cookie HttpOnly dari backend.
 * onSuccess menerima { user, created, passwordCleared }.
 */
export function GoogleButton({ text = 'continue_with', onSuccess, className }) {
  const google = useGoogleAuth();
  const dark = useThemeStore((s) => s.resolved) === 'dark';
  const box = useRef(null);
  const [width, setWidth] = useState(0);

  // Lebar tombol Google harus angka piksel (200–400), jadi ikuti lebar kolom form
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const update = () => setWidth(Math.min(400, Math.max(200, Math.floor(el.clientWidth))));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!googleEnabled) return null;

  return (
    <div
      ref={box}
      aria-busy={google.isPending}
      className={cn('relative flex min-h-10 w-full justify-center', google.isPending && 'pointer-events-none opacity-60', className)}
    >
      {width > 0 && (
        <GoogleLogin
          theme={dark ? 'filled_black' : 'outline'}
          size="large"
          shape="pill"
          text={text}
          width={width}
          // mutateAsync, bukan mutate: callback mutate() dibuang TanStack kalau halaman
          // sudah di-unmount oleh redirect GuestRoute setelah setUser
          onSuccess={({ credential }) =>
            google.mutateAsync(credential).then(onSuccess, (err) => toast.error(errorMessage(err, 'Login Google gagal')))
          }
          onError={() => toast.error('Login Google dibatalkan atau gagal')}
        />
      )}
      {google.isPending && (
        <span className="absolute inset-0 grid place-items-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </span>
      )}
    </div>
  );
}

// Pemisah "atau" antara form dan tombol Google
export function OrDivider() {
  if (!googleEnabled) return null;
  return (
    <div className="flex items-center gap-3 text-caption text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      atau
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
