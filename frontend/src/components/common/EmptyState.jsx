import { cn } from '@/lib/utils';

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-lg bg-nested px-6 py-10 text-center', className)}>
      {Icon && (
        <div className="mb-3 grid size-12 place-items-center rounded-full bg-card shadow-card">
          <Icon className="size-5 text-muted-foreground" />
        </div>
      )}
      <p className="text-[15px] font-semibold">{title}</p>
      {description && <p className="mt-1 max-w-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
