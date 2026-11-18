import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { StatusPill } from '@/components/common/Pills';
import { STATUS, STATUS_ORDER } from '@/lib/constants';
import { useUpdateStatus } from '@/hooks/useTasks';
import { errorMessage } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Ubah status cepat langsung dari kartu (optimistic update)
export function StatusSelect({ task, readOnly }) {
  const update = useUpdateStatus();
  if (readOnly) return <StatusPill status={task.status} />;

  const change = (status) => {
    if (status === task.status) return;
    update.mutate(
      { id: task.id, status },
      {
        onSuccess: () => status === 'selesai' && toast.success('Mantap! Tugas ditandai selesai'),
        onError: (err) => toast.error(errorMessage(err, 'Gagal mengubah status')),
      },
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'group inline-flex items-center gap-1.5 rounded-full py-1 pr-2 pl-2.5 text-caption whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            STATUS[task.status].className,
          )}
          aria-label={`Status: ${STATUS[task.status].label}. Ubah status`}
        >
          <span className={cn('size-1.5 rounded-full', STATUS[task.status].dot)} />
          {STATUS[task.status].label}
          <ChevronDown className="size-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="rounded-lg shadow-floating">
        {STATUS_ORDER.map((s) => (
          <DropdownMenuItem key={s} onClick={() => change(s)} className="gap-2">
            <span className={cn('size-2 rounded-full', STATUS[s].dot)} />
            {STATUS[s].label}
            {s === task.status && <Check className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
