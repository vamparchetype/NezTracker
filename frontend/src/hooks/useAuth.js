import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export const homeFor = (user) => (user?.role === 'admin' ? '/admin' : '/dashboard');

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body) => api.post('/auth/login', body).then((r) => r.data.user),
    onSuccess: (user) => {
      qc.clear();
      setUser(user);
    },
  });
}

export function useRegister() {
  const setUser = useAuthStore((s) => s.setUser);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body) => api.post('/auth/register', body).then((r) => r.data.user),
    onSuccess: (user) => {
      qc.clear();
      setUser(user);
    },
  });
}

// Login / daftar dengan Google: kirim ID token, backend memasang cookie sesi yang sama
export function useGoogleAuth() {
  const setUser = useAuthStore((s) => s.setUser);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (credential) => api.post('/auth/google', { credential }).then((r) => r.data),
    onSuccess: ({ user }) => {
      qc.clear();
      setUser(user);
    },
  });
}

export const useForgotPassword = () =>
  useMutation({ mutationFn: (email) => api.post('/auth/password/forgot', { email }).then((r) => r.data) });

export const useResetPassword = () =>
  useMutation({ mutationFn: (body) => api.post('/auth/password/reset', body).then((r) => r.data) });

export function useLogout() {
  const clear = useAuthStore((s) => s.clear);
  const qc = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      clear();
      qc.clear();
      navigate('/login', { replace: true });
    },
  });
}
