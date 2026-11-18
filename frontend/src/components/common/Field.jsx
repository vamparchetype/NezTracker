import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

// Label + kontrol + pesan error, dipakai di semua form
export function Field({ label, htmlFor, error, hint, className, children }) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      {label && (
        <Label htmlFor={htmlFor} className="text-caption text-muted-foreground">
          {label}
        </Label>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-caption text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-caption text-subtle-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
