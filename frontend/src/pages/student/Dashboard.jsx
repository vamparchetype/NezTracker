import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/common/PageHeader';
import BlurText from '@/components/reactbits/BlurText';
import { StudentDashboardView, DashboardSkeleton } from '@/components/dashboard/StudentDashboardView';
import { useTaskDialogs } from '@/components/tasks/useTaskDialogs';
import { useDashboard } from '@/hooks/useTasks';
import { useAuthStore } from '@/store/authStore';
import { fmtDate } from '@/lib/format';
import { errorMessage } from '@/lib/api';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 19) return 'Selamat sore';
  return 'Selamat malam';
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, error } = useDashboard();
  const { handlers, dialogs } = useTaskDialogs();

  return (
    <>
      <PageHeader
        eyebrow={<span className="text-caption text-muted-foreground">{fmtDate(new Date(), 'EEEE, d MMMM yyyy')}</span>}
        title={
          <BlurText
            as="span"
            text={`${greeting()}, ${user.name.split(' ')[0]} 👋`}
            trigger="load"
            delay={70}
            blur={8}
            distance={14}
            stepDuration={0.3}
          />
        }
        description="Ringkasan tugas kuliahmu minggu ini."
        actions={
          <Button onClick={() => handlers.onCreate()}>
            <Plus /> Tambah tugas
          </Button>
        }
      />
      {isLoading ? (
        <DashboardSkeleton />
      ) : error ? (
        <div className="bento text-destructive">{errorMessage(error)}</div>
      ) : (
        <StudentDashboardView data={data} handlers={handlers} />
      )}
      {dialogs}
    </>
  );
}
