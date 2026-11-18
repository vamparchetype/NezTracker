import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/common/PageHeader';
import { UserAvatar } from '@/components/common/UserAvatar';
import { StudentDashboardView, DashboardSkeleton } from '@/components/dashboard/StudentDashboardView';
import { TaskGrid } from '@/components/tasks/TaskBoard';
import { useInspectUser } from '@/hooks/useAdmin';
import { STATUS, STATUS_ORDER } from '@/lib/constants';
import { fmtDate } from '@/lib/format';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

// Admin memantau dashboard mahasiswa dalam mode read-only
export default function InspectUserPage() {
  const { userId } = useParams();
  const { data, isLoading, error } = useInspectUser(userId);
  const [status, setStatus] = useState('all');

  const tasks = useMemo(
    () => (data?.tasks ?? []).filter((t) => status === 'all' || t.status === status),
    [data, status],
  );

  return (
    <>
      <Button variant="ghost" size="sm" asChild className="mb-3 -ml-2">
        <Link to="/admin/users">
          <ArrowLeft /> Daftar mahasiswa
        </Link>
      </Button>

      {error ? (
        <div className="bento text-destructive">{errorMessage(error)}</div>
      ) : isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <PageHeader
            eyebrow={
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-caption text-on-cream">
                <Eye className="size-3.5" /> Mode pantau · hanya baca
              </span>
            }
            title={
              <span className="flex items-center gap-3">
                <UserAvatar user={data.student} className="size-11" />
                <span className="min-w-0">
                  <span className="block truncate">{data.student.name}</span>
                </span>
              </span>
            }
            description={
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-mono text-[12px]">{data.student.nim}</span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="size-3.5" /> {data.student.email}
                </span>
                <span>Bergabung {fmtDate(data.student.createdAt)}</span>
              </span>
            }
          />

          <Tabs defaultValue="dashboard">
            <TabsList className="mb-4 h-10 rounded-full bg-card p-1 shadow-card">
              <TabsTrigger value="dashboard" className="rounded-full px-4">
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="tasks" className="rounded-full px-4">
                Semua tugas ({data.tasks.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard">
              <StudentDashboardView data={data.dashboard} readOnly />
            </TabsContent>
            <TabsContent value="tasks" className="grid gap-4">
              <div className="flex flex-wrap gap-2">
                {['all', ...STATUS_ORDER].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    aria-pressed={status === s}
                    className={cn(
                      'h-9 rounded-full px-4 text-[13px] font-semibold transition-colors',
                      status === s ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground shadow-card hover:text-foreground',
                    )}
                  >
                    {s === 'all' ? 'Semua' : STATUS[s].label}
                  </button>
                ))}
              </div>
              <TaskGrid tasks={tasks} readOnly />
            </TabsContent>
          </Tabs>
        </>
      )}
    </>
  );
}
