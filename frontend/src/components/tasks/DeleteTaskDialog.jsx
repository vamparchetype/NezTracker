import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useDeleteTask } from '@/hooks/useTasks';
import { errorMessage } from '@/lib/api';

export function DeleteTaskDialog({ task, open, onOpenChange }) {
  const del = useDeleteTask();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus tugas ini?</AlertDialogTitle>
          <AlertDialogDescription>
            “{task?.title}” beserta pengingatnya akan dihapus permanen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full">Batal</AlertDialogCancel>
          <AlertDialogAction
            className="rounded-full bg-destructive text-white hover:bg-destructive/90"
            onClick={() =>
              del.mutate(task.id, {
                onSuccess: () => toast.success('Tugas dihapus'),
                onError: (err) => toast.error(errorMessage(err, 'Gagal menghapus tugas')),
              })
            }
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
