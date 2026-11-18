import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DAYS, PRIORITY, SOURCE, STATUS, STATUS_ORDER, TASK_TYPE } from '@/lib/constants';
import { useCourses } from '@/hooks/useTasks';
import { cn } from '@/lib/utils';

export const EMPTY_FILTERS = {
  search: '',
  day: 'all',
  courseId: 'all',
  taskType: 'all',
  status: 'all',
  priority: 'all',
  source: 'all',
  sort: 'due_asc',
};

function FilterSelect({ value, onChange, placeholder, items, className }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={cn('w-full', value !== 'all' && 'border-lavender-deep bg-lavender/30')}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={cn('rounded-lg', className)}>
        {items.map(([v, label]) => (
          <SelectItem key={v} value={v}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function TaskFilters({ filters, onChange }) {
  const { data: courses = [] } = useCourses();
  const set = (key) => (value) =>
    onChange({ ...filters, [key]: value, ...(key === 'day' && value !== 'all' ? { courseId: 'all' } : {}) });

  const visibleCourses = filters.day === 'all' ? courses : courses.filter((c) => c.dayOfWeek === filters.day);
  const active = Object.entries(filters).filter(([k, v]) => k !== 'sort' && v && v !== 'all').length;

  return (
    <div className="bento grid gap-3 p-4 md:p-5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(e) => set('search')(e.target.value)}
            placeholder="Cari judul atau catatan tugas…"
            className="pl-10"
            aria-label="Cari tugas"
          />
        </div>
        {active > 0 && (
          <Button variant="ghost" onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })}>
            <X /> Reset ({active})
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <FilterSelect value={filters.day} onChange={set('day')} items={[['all', 'Semua hari'], ...DAYS.map((d) => [d, d])]} />
        <FilterSelect
          value={filters.courseId}
          onChange={set('courseId')}
          items={[['all', 'Semua mata kuliah'], ...visibleCourses.map((c) => [String(c.id), c.courseName])]}
        />
        <FilterSelect
          value={filters.taskType}
          onChange={set('taskType')}
          items={[['all', 'Semua jenis'], ...Object.entries(TASK_TYPE).map(([k, v]) => [k, v.label])]}
        />
        <FilterSelect
          value={filters.status}
          onChange={set('status')}
          items={[['all', 'Semua status'], ...STATUS_ORDER.map((s) => [s, STATUS[s].label])]}
        />
        <FilterSelect
          value={filters.priority}
          onChange={set('priority')}
          items={[['all', 'Semua prioritas'], ...Object.entries(PRIORITY).map(([k, v]) => [k, v.label])]}
        />
        <FilterSelect
          value={filters.source}
          onChange={set('source')}
          items={[['all', 'Semua sumber'], ...Object.entries(SOURCE).map(([k, v]) => [k, v.label])]}
        />
        <Select value={filters.sort} onValueChange={set('sort')}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-lg">
            <SelectItem value="due_asc">Tenggat terdekat</SelectItem>
            <SelectItem value="due_desc">Tenggat terjauh</SelectItem>
            <SelectItem value="priority">Prioritas tertinggi</SelectItem>
            <SelectItem value="created_desc">Terbaru dibuat</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
