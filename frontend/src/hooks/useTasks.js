import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== '' && v !== 'all'));

export const useCourses = () =>
  useQuery({
    queryKey: ['courses'],
    queryFn: () => api.get('/courses').then((r) => r.data.courses),
    staleTime: Infinity,
  });

export const useDashboard = () =>
  useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/dashboard').then((r) => r.data) });

export const useTasks = (filters = {}) =>
  useQuery({
    queryKey: ['tasks', clean(filters)],
    queryFn: () => api.get('/tasks', { params: clean(filters) }).then((r) => r.data.tasks),
    placeholderData: keepPreviousData,
  });

const useInvalidateTasks = () => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['tasks'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

export function useSaveTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: ({ id, ...body }) =>
      (id ? api.patch(`/tasks/${id}`, body) : api.post('/tasks', body)).then((r) => r.data.task),
    onSuccess: invalidate,
  });
}

export function useDeleteTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({ mutationFn: (id) => api.delete(`/tasks/${id}`), onSuccess: invalidate });
}

// Optimistic update: status langsung berubah di UI, dibatalkan bila server menolak
export function useUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => api.patch(`/tasks/${id}/status`, { status }).then((r) => r.data.task),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['tasks'] });
      await qc.cancelQueries({ queryKey: ['dashboard'] });
      const snapshot = qc.getQueriesData({ queryKey: ['tasks'] });
      qc.setQueriesData({ queryKey: ['tasks'] }, (old) =>
        Array.isArray(old) ? old.map((t) => (t.id === id ? { ...t, status } : t)) : old,
      );
      return { snapshot };
    },
    onError: (_e, _v, ctx) => ctx?.snapshot?.forEach(([key, data]) => qc.setQueryData(key, data)),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export const useReminders = (taskId) =>
  useQuery({
    queryKey: ['reminders', taskId],
    queryFn: () => api.get(`/tasks/${taskId}/reminders`).then((r) => r.data.reminders),
    enabled: !!taskId,
  });

export function useAddReminder(taskId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body) => api.post(`/tasks/${taskId}/reminders`, body).then((r) => r.data.reminder),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reminders', taskId] });
      qc.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useDeleteReminder(taskId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/reminders/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reminders', taskId] });
      qc.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
