import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useAdminStats = () =>
  useQuery({ queryKey: ['admin', 'stats'], queryFn: () => api.get('/admin/stats').then((r) => r.data) });

export const useAdminUsers = ({ search, page, role = 'user' }) =>
  useQuery({
    queryKey: ['admin', 'users', search, page, role],
    queryFn: () =>
      api.get('/admin/users', { params: { search: search || undefined, page, pageSize: 10, role } }).then((r) => r.data),
    placeholderData: keepPreviousData,
  });

export const useInspectUser = (userId) =>
  useQuery({
    queryKey: ['admin', 'inspect', userId],
    queryFn: () => api.get(`/admin/users/${userId}/dashboard`).then((r) => r.data),
    enabled: !!userId,
  });

const useAdminMutation = (fn) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['courses'] });
    },
  });
};

// Pengguna
export const useSaveUser = () =>
  useAdminMutation(({ id, ...body }) =>
    (id ? api.patch(`/admin/users/${id}`, body) : api.post('/admin/users', body)).then((r) => r.data.user),
  );
export const useDeleteUser = () => useAdminMutation((id) => api.delete(`/admin/users/${id}`));

// Mata kuliah
export const useAdminCourses = () =>
  useQuery({ queryKey: ['admin', 'courses'], queryFn: () => api.get('/admin/courses').then((r) => r.data.courses) });
export const useSaveCourse = () =>
  useAdminMutation(({ id, ...body }) =>
    (id ? api.patch(`/admin/courses/${id}`, body) : api.post('/admin/courses', body)).then((r) => r.data.course),
  );
export const useDeleteCourse = () => useAdminMutation((id) => api.delete(`/admin/courses/${id}`));

// Tugas admin (untuk semua mahasiswa)
export const useAdminTasks = () =>
  useQuery({ queryKey: ['admin', 'tasks'], queryFn: () => api.get('/admin/tasks').then((r) => r.data.tasks) });
export const useSaveAdminTask = () =>
  useAdminMutation(({ id, ...body }) =>
    (id ? api.patch(`/admin/tasks/${id}`, body) : api.post('/admin/tasks', body)).then((r) => r.data.task),
  );
export const useDeleteAdminTask = () => useAdminMutation((id) => api.delete(`/admin/tasks/${id}`));
