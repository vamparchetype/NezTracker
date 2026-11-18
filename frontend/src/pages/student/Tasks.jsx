import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Columns3, LayoutGrid, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/common/PageHeader';
import { EMPTY_FILTERS, TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskBoard, TaskGrid } from '@/components/tasks/TaskBoard';
import { useTaskDialogs } from '@/components/tasks/useTaskDialogs';
import { useTasks } from '@/hooks/useTasks';
import { useDebounce } from '@/hooks/useDebounce';
import { errorMessage } from '@/lib/api';

const readView = () => {
  try {
    return localStorage.getItem('tt-task-view') || 'grid';
  } catch {
    return 'grid';
  }
};

export default function TasksPage() {
  const [params] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    day: params.get('day') || 'all',
    courseId: params.get('courseId') || 'all',
  }));
  const [view, setView] = useState(readView);
  const search = useDebounce(filters.search);
  const query = useMemo(() => ({ ...filters, search }), [filters, search]);
  const { data: tasks = [], isLoading, error, isFetching } = useTasks(query);
  const { handlers, dialogs } = useTaskDialogs();

  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem('tt-task-view', v);
    } catch {
      /* abaikan */
    }
  };

  return (
    <>
      <PageHeader
        title="Tugas saya"
        description="Kelola, filter, dan pantau progres semua tugas kuliahmu."
        actions={
          <>
            <Tabs value={view} onValueChange={changeView}>
              <TabsList className="h-10 rounded-full bg-card p-1 shadow-card">
                <TabsTrigger value="grid" className="rounded-full px-3" aria-label="Tampilan grid">
                  <LayoutGrid /> <span className="hidden sm:inline">Grid</span>
                </TabsTrigger>
                <TabsTrigger value="board" className="rounded-full px-3" aria-label="Tampilan papan">
                  <Columns3 /> <span className="hidden sm:inline">Papan</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button onClick={() => handlers.onCreate()}>
              <Plus /> Tambah tugas
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:gap-6">
        <TaskFilters filters={filters} onChange={setFilters} />

        <div className="flex items-center justify-between text-caption text-muted-foreground">
          <span>{isLoading ? 'Memuat…' : `${tasks.length} tugas`}</span>
          {isFetching && !isLoading && <span>Memperbarui…</span>}
        </div>

        {error ? (
          <div className="bento text-destructive">{errorMessage(error)}</div>
        ) : isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-lg bg-card shadow-card" />
            ))}
          </div>
        ) : view === 'board' ? (
          <TaskBoard tasks={tasks} handlers={handlers} />
        ) : (
          <TaskGrid
            tasks={tasks}
            handlers={handlers}
            emptyAction={
              <Button onClick={() => handlers.onCreate()}>
                <Plus /> Tambah tugas
              </Button>
            }
          />
        )}
      </div>
      {dialogs}
    </>
  );
}
