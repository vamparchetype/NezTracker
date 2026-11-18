import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/common/Logo';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-svh place-items-center bg-background p-4">
      <div className="bento flex max-w-md flex-col items-center gap-4 text-center">
        <Logo />
        <p className="text-kpi">404</p>
        <p className="text-muted-foreground">Halaman yang kamu cari tidak ditemukan.</p>
        <Button asChild>
          <Link to="/">Kembali ke beranda</Link>
        </Button>
      </div>
    </div>
  );
}
