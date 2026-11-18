import { cn } from '@/lib/utils';
import { PRIORITY, SOURCE, STATUS, TASK_TYPE } from '@/lib/constants';

const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption whitespace-nowrap';

// Status selalu disertai teks + titik, tidak hanya warna (aksesibilitas)
export function StatusPill({ status, className }) {
  const s = STATUS[status];
  return (
    <span className={cn(base, s.className, className)}>
      <span className={cn('size-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  );
}

export function PriorityPill({ priority, className }) {
  const p = PRIORITY[priority];
  return <span className={cn(base, p.className, className)}>Prioritas {p.label}</span>;
}

export function SourcePill({ source, className }) {
  if (!source || source === 'manual') return null;
  const s = SOURCE[source];
  return <span className={cn(base, 'font-semibold', s.className, className)}>{s.label}</span>;
}

export function TypePill({ type, className }) {
  const t = TASK_TYPE[type];
  return <span className={cn(base, t.className, className)}>{t.label}</span>;
}
