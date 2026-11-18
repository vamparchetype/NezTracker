import { useState } from 'react';
import { NavLink, Outlet, useLocation, useMatch } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Logo } from '@/components/common/Logo';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { NotificationBell } from '@/components/NotificationBell';
import { useAuthStore } from '@/store/authStore';
import { useSidebarStore } from '@/store/sidebarStore';
import { useLogout } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const STUDENT_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tugas Saya', icon: ListChecks },
  { to: '/schedule', label: 'Jadwal Kuliah', icon: CalendarDays },
  { to: '/profile', label: 'Profil', icon: UserRound },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard Admin', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Pengguna', icon: Users },
  { to: '/admin/tasks', label: 'Tugas Bersama', icon: ListChecks },
  { to: '/admin/courses', label: 'Mata Kuliah', icon: BookOpen },
  { to: '/admin/profile', label: 'Profil', icon: UserRound },
];

// Saat sidebar berupa rail ikon, label muncul sebagai tooltip di kanan
function RailTip({ label, enabled, children }) {
  if (!enabled) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={12}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

// className harus string (bukan fungsi NavLink): Slot milik TooltipTrigger asChild
// menggabungkan className sebagai teks, fungsi akan rusak jadi kelas sampah.
function NavItem({ to, label, icon: Icon, end, onNavigate, collapsed }) {
  const isActive = !!useMatch({ path: to, end: !!end });
  return (
    <RailTip label={label} enabled={collapsed}>
      <NavLink
        to={to}
        end={end}
        onClick={onNavigate}
        className={cn(
          'flex h-11 items-center rounded-full font-medium whitespace-nowrap transition-colors',
          collapsed ? 'w-11 justify-center' : 'gap-3 px-4',
          isActive ? 'bg-lavender text-on-pastel' : 'text-white/70 hover:bg-white/10 hover:text-white',
        )}
      >
        <Icon className="size-[18px] shrink-0" />
        <span className={cn(collapsed && 'sr-only')}>{label}</span>
      </NavLink>
    </RailTip>
  );
}

function NavItems({ items, onNavigate, collapsed = false }) {
  return (
    <nav className={cn('grid gap-1', collapsed && 'justify-items-center')}>
      {items.map((item) => (
        <NavItem key={item.to} {...item} onNavigate={onNavigate} collapsed={collapsed} />
      ))}
    </nav>
  );
}

function SidebarBody({ user, items, onNavigate, onLogout, collapsed = false }) {
  const logout = (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={onLogout}
      className="shrink-0 text-white/60 hover:bg-white/10 hover:text-white"
      aria-label="Keluar"
    >
      <LogOut />
    </Button>
  );

  return (
    <div className={cn('flex h-full flex-col gap-8 transition-[padding] duration-200', collapsed ? 'items-center px-3 py-5' : 'p-5')}>
      <Logo inverted compact={collapsed} />
      {user.role === 'admin' &&
        (collapsed ? (
          <RailTip label="Mode Administrator" enabled>
            <div className="grid size-9 place-items-center rounded-full bg-white/10 text-white/80" aria-label="Mode Administrator">
              <ShieldCheck className="size-4" />
            </div>
          </RailTip>
        ) : (
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-caption whitespace-nowrap text-white/80">
            <ShieldCheck className="size-3.5" /> Mode Administrator
          </div>
        ))}
      <NavItems items={items} onNavigate={onNavigate} collapsed={collapsed} />
      {collapsed ? (
        <div className="mt-auto flex flex-col items-center gap-2 rounded-lg bg-white/5 p-1.5">
          <RailTip label={user.name} enabled>
            <span>
              <UserAvatar user={user} />
            </span>
          </RailTip>
          <RailTip label="Keluar" enabled>
            {logout}
          </RailTip>
        </div>
      ) : (
        <div className="mt-auto w-full rounded-lg bg-white/5 p-3">
          <div className="flex items-center gap-3">
            <UserAvatar user={user} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">{user.name}</p>
              <p className="truncate font-mono text-[12px] text-white/50">{user.nim ?? user.email}</p>
            </div>
            {logout}
          </div>
        </div>
      )}
    </div>
  );
}

export function AppLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleSidebar = useSidebarStore((s) => s.toggle);
  const items = user.role === 'admin' ? ADMIN_NAV : STUDENT_NAV;
  const profilePath = user.role === 'admin' ? '/admin/profile' : '/profile';

  return (
    <div className="min-h-svh bg-background">
      {/* Sidebar desktop: lebar penuh (256px) atau rail ikon (72px) */}
      <aside
        id="app-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden overflow-x-hidden overflow-y-auto bg-sidebar transition-[width] duration-200 ease-out lg:block',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <SidebarBody user={user} items={items} collapsed={collapsed} onLogout={() => logout.mutate()} />
      </aside>

      {/* Sidebar mobile */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 border-0 bg-sidebar p-0 text-white">
          <SheetTitle className="sr-only">Navigasi</SheetTitle>
          <SidebarBody user={user} items={items} onNavigate={() => setOpen(false)} onLogout={() => logout.mutate()} />
        </SheetContent>
      </Sheet>

      <div className={cn('transition-[padding] duration-200 ease-out', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 bg-background/80 px-4 backdrop-blur md:px-8">
          {/* Mobile/tablet: buka sheet. Desktop: ciutkan/lebarkan sidebar. */}
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu">
            <Menu />
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hidden lg:inline-flex"
                onClick={toggleSidebar}
                aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
                aria-expanded={!collapsed}
                aria-controls="app-sidebar"
              >
                <Menu />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}</TooltipContent>
          </Tooltip>
          <div className="min-w-0 lg:hidden">
            <Logo taglineClassName="hidden sm:block" />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            {user.role === 'user' && <NotificationBell />}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="ml-1 rounded-full focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none" aria-label="Menu akun">
                  <UserAvatar user={user} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-lg shadow-floating">
                <DropdownMenuLabel>
                  <p className="truncate">{user.name}</p>
                  <p className="truncate text-caption font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <NavLink to={profilePath}>
                    <Settings /> Pengaturan Akun
                  </NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => logout.mutate()}>
                  <LogOut /> Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 pt-2 pb-12 md:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
