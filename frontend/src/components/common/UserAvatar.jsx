import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';

export function UserAvatar({ user, className }) {
  return (
    <Avatar className={cn('size-9', className)}>
      {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} className="object-cover" />}
      <AvatarFallback className="bg-lavender text-caption font-semibold text-on-pastel">
        {initials(user?.name)}
      </AvatarFallback>
    </Avatar>
  );
}
