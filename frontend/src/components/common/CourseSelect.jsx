import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DAYS, NO_DAY } from '@/lib/constants';
import { useCourses } from '@/hooks/useTasks';

// Pilihan mata kuliah dikelompokkan per hari + "Tanpa jadwal"
export function CourseSelect({ value, onChange, invalid, placeholder = 'Pilih mata kuliah', allOption, className }) {
  const { data: courses = [] } = useCourses();
  const groups = [...DAYS, NO_DAY]
    .map((day) => ({ day, items: courses.filter((c) => (c.dayOfWeek ?? NO_DAY) === day) }))
    .filter((g) => g.items.length);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className ?? 'w-full'} aria-invalid={invalid}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="max-h-80 rounded-lg">
        {allOption && <SelectItem value="all">{allOption}</SelectItem>}
        {groups.map((g) => (
          <SelectGroup key={g.day}>
            <SelectLabel>{g.day}</SelectLabel>
            {g.items.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.courseName}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
