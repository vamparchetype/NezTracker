import { cn } from '@/lib/utils';

// compact: ikon saja (rail sidebar). taglineClassName: mis. 'hidden sm:block' di header mobile.
export function Logo({ className, inverted = false, compact = false, taglineClassName }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-md',
          inverted ? 'bg-lavender text-on-pastel' : 'bg-primary text-primary-foreground',
        )}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="3" width="7.5" height="11" rx="2" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
          <path d="m14.5 18.5 2 2 3.5-4" />
        </svg>
      </div>
      {compact ? (
        <span className="sr-only">NezTracker</span>
      ) : (
        <div className="leading-tight whitespace-nowrap">
          <p className={cn('text-[15px] font-semibold', inverted && 'text-white')}>NezTracker</p>
          <p className={cn('text-caption', inverted ? 'text-white/60' : 'text-muted-foreground', taglineClassName)}>
            Pantau Tugas Mahasiswa
          </p>
        </div>
      )}
    </div>
  );
}
