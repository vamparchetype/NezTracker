import { useState } from 'react';
import { TaskFormDialog } from './TaskFormDialog';
import { ReminderDialog } from './ReminderDialog';
import { DeleteTaskDialog } from './DeleteTaskDialog';

// Satu tempat untuk state dialog tambah/edit/reminder/hapus
export function useTaskDialogs() {
  const [form, setForm] = useState({ open: false, task: null, courseId: null });
  const [reminder, setReminder] = useState({ open: false, task: null });
  const [del, setDel] = useState({ open: false, task: null });

  const handlers = {
    onCreate: (courseId = null) => setForm({ open: true, task: null, courseId }),
    onEdit: (task) => setForm({ open: true, task, courseId: null }),
    onReminder: (task) => setReminder({ open: true, task }),
    onDelete: (task) => setDel({ open: true, task }),
  };

  const dialogs = (
    <>
      <TaskFormDialog
        open={form.open}
        task={form.task}
        defaultCourseId={form.courseId}
        onOpenChange={(open) => setForm((s) => ({ ...s, open }))}
      />
      <ReminderDialog
        open={reminder.open}
        task={reminder.task}
        onOpenChange={(open) => setReminder((s) => ({ ...s, open }))}
      />
      <DeleteTaskDialog open={del.open} task={del.task} onOpenChange={(open) => setDel((s) => ({ ...s, open }))} />
    </>
  );

  return { handlers, dialogs };
}
