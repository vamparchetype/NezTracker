import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMarkRead, useNotifications } from '@/hooks/useNotifications';
import { fmtRelative } from '@/lib/format';
import { cn } from '@/lib/utils';

export function NotificationBell() {
  const { data } = useNotifications();
  const markRead = useMarkRead();
  const navigate = useNavigate();
  const unread = data?.unread ?? 0;
  const list = data?.notifications ?? [];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifikasi, ${unread} belum dibaca`}>
          <Bell />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-lavender-deep px-1 text-[10px] leading-4 font-semibold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(360px,calc(100vw-2rem))] rounded-lg p-0 shadow-floating">
        <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
          <p className="text-[15px] font-semibold">Notifikasi</p>
          <Button variant="ghost" size="xs" disabled={!unread} onClick={() => markRead.mutate(undefined)}>
            <CheckCheck /> Tandai dibaca
          </Button>
        </div>
        <ScrollArea className="max-h-96">
          {list.length === 0 ? (
            <p className="px-4 py-10 text-center text-muted-foreground">Belum ada notifikasi.</p>
          ) : (
            <ul className="p-2">
              {list.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!n.isRead) markRead.mutate(n.id);
                      navigate('/tasks');
                    }}
                    className={cn(
                      'flex w-full gap-3 rounded-md p-3 text-left transition-colors hover:bg-nested',
                      !n.isRead && 'bg-lavender/30',
                    )}
                  >
                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-lavender-deep')} />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{n.title}</span>
                      <span className="block text-muted-foreground">{n.message}</span>
                      <span className="mt-1 block text-caption text-subtle-foreground">{fmtRelative(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
