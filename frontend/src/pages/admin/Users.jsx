import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, MoreHorizontal, Pencil, Plus, Search, Trash2, Users as UsersIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PageHeader } from '@/components/common/PageHeader';
import { UserAvatar } from '@/components/common/UserAvatar';
import { EmptyState } from '@/components/common/EmptyState';
import { UserFormDialog } from '@/components/admin/UserFormDialog';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { useAdminUsers, useDeleteUser } from '@/hooks/useAdmin';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuthStore } from '@/store/authStore';
import { fmtDate } from '@/lib/format';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

function RowActions({ u, me, onEdit, onDelete }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Aksi untuk ${u.name}`} onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-lg shadow-floating">
        {u.role === 'user' && (
          <DropdownMenuItem asChild>
            <Link to={`/admin/users/${u.id}`}>
              <Eye /> Pantau dashboard
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => onEdit(u)}>
          <Pencil /> Edit akun
        </DropdownMenuItem>
        {u.id !== me.id && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(u)}>
              <Trash2 /> Hapus akun
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function UsersPage() {
  const me = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('user');
  const [form, setForm] = useState({ open: false, user: null });
  const [del, setDel] = useState(null);
  const q = useDebounce(search.trim());
  const { data, isLoading, isFetching, error } = useAdminUsers({ search: q, page, role });
  const remove = useDeleteUser();
  const users = data?.users ?? [];
  const pg = data?.pagination;

  return (
    <>
      <PageHeader
        title="Pengguna"
        description="Kelola akun mahasiswa dan administrator. Pilih mahasiswa untuk memantau dashboard-nya."
        actions={
          <Button onClick={() => setForm({ open: true, user: null })}>
            <Plus /> Tambah akun
          </Button>
        }
      />

      <section className="bento p-4 md:p-6">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Tabs
              value={role}
              onValueChange={(v) => {
                setRole(v);
                setPage(1);
              }}
            >
              <TabsList className="h-10 rounded-full bg-nested p-1">
                <TabsTrigger value="user" className="rounded-full px-4">Mahasiswa</TabsTrigger>
                <TabsTrigger value="admin" className="rounded-full px-4">Admin</TabsTrigger>
                <TabsTrigger value="all" className="rounded-full px-4">Semua</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama, NIM, atau email…"
                className="pl-10"
                aria-label="Cari pengguna"
              />
            </div>
          </div>
          <p className="text-caption text-muted-foreground">{isFetching ? 'Memuat…' : `${pg?.total ?? 0} akun`}</p>
        </div>

        {error ? (
          <p className="text-destructive">{errorMessage(error)}</p>
        ) : isLoading ? (
          <div className="grid gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-nested" />
            ))}
          </div>
        ) : !users.length ? (
          <EmptyState icon={UsersIcon} title="Tidak ada akun" description={q ? `Tidak ada hasil untuk “${q}”.` : 'Belum ada akun di kategori ini.'} />
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-border-subtle hover:bg-transparent">
                    <TableHead>Pengguna</TableHead>
                    <TableHead>NIM</TableHead>
                    <TableHead>Peran</TableHead>
                    <TableHead>Bergabung</TableHead>
                    <TableHead className="w-40">Progres tugas</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => {
                    const pct = u.taskCount ? Math.round((u.doneCount / u.taskCount) * 100) : 0;
                    return (
                      <TableRow key={u.id} className="border-border-subtle hover:bg-nested">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <UserAvatar user={u} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">
                                {u.name} {u.id === me.id && <span className="text-caption text-muted-foreground">(kamu)</span>}
                              </p>
                              <p className="truncate text-caption text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-[12px]">{u.nim ?? '–'}</TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-1 text-caption',
                              u.role === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-lavender text-on-pastel',
                            )}
                          >
                            {u.role === 'admin' ? 'Admin' : 'Mahasiswa'}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{fmtDate(u.createdAt)}</TableCell>
                        <TableCell>
                          {u.role === 'user' ? (
                            <div className="flex items-center gap-2">
                              <div className="h-2 flex-1 overflow-hidden rounded-full bg-nested">
                                <div className="h-full rounded-full bg-lavender-deep" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-12 text-right font-mono text-[12px] text-muted-foreground">
                                {u.doneCount}/{u.taskCount}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">–</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <RowActions u={u} me={me} onEdit={(user) => setForm({ open: true, user })} onDelete={setDel} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-2 md:hidden">
              {users.map((u) => (
                <li key={u.id} className="flex items-center gap-3 rounded-lg bg-nested p-3">
                  <UserAvatar user={u} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{u.name}</p>
                    <p className="truncate font-mono text-[12px] text-muted-foreground">{u.nim ?? u.email}</p>
                    <p className="text-caption text-muted-foreground">
                      {u.role === 'admin' ? 'Admin' : `${u.doneCount}/${u.taskCount} tugas selesai`}
                    </p>
                  </div>
                  <RowActions u={u} me={me} onEdit={(user) => setForm({ open: true, user })} onDelete={setDel} />
                </li>
              ))}
            </ul>

            {pg && pg.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-end gap-2">
                <span className="mr-2 text-caption text-muted-foreground">
                  Halaman {pg.page} dari {pg.totalPages}
                </span>
                <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Sebelumnya">
                  <ChevronLeft />
                </Button>
                <Button variant="outline" size="icon-sm" disabled={page >= pg.totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Berikutnya">
                  <ChevronRight />
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <UserFormDialog open={form.open} user={form.user} onOpenChange={(open) => setForm((s) => ({ ...s, open }))} />
      <ConfirmDelete
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title={`Hapus akun ${del?.name ?? ''}?`}
        description="Akun beserta semua tugas, pengingat, dan notifikasinya akan dihapus permanen."
        onConfirm={() =>
          remove.mutate(del.id, {
            onSuccess: () => toast.success('Akun dihapus'),
            onError: (err) => toast.error(errorMessage(err, 'Gagal menghapus akun')),
          })
        }
      />
    </>
  );
}
