import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export const useProfile = () =>
  useQuery({ queryKey: ['profile'], queryFn: () => api.get('/profile').then((r) => r.data.user) });

const useSyncUser = () => {
  const setUser = useAuthStore((s) => s.setUser);
  const qc = useQueryClient();
  return (user) => {
    setUser(user);
    qc.invalidateQueries({ queryKey: ['profile'] });
  };
};

export function useUpdateProfile() {
  const sync = useSyncUser();
  return useMutation({
    mutationFn: (body) => api.patch('/profile', body).then((r) => r.data.user),
    onSuccess: sync,
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: (body) => api.patch('/profile/password', body) });
}

// Kirim kode OTP ke email akun sendiri (lupa password lama / buat password)
export const useSendPasswordOtp = () =>
  useMutation({ mutationFn: () => api.post('/profile/password/otp').then((r) => r.data) });

export function useOtpPassword() {
  const sync = useSyncUser();
  return useMutation({
    mutationFn: (body) => api.post('/profile/password/reset', body).then((r) => r.data.user),
    onSuccess: sync,
  });
}

export function useUploadAvatar() {
  const sync = useSyncUser();
  return useMutation({
    mutationFn: (file) => {
      const form = new FormData();
      form.append('avatar', file);
      return api.post('/profile/avatar', form).then((r) => r.data.user);
    },
    onSuccess: sync,
  });
}

export function useRemoveAvatar() {
  const sync = useSyncUser();
  return useMutation({ mutationFn: () => api.delete('/profile/avatar').then((r) => r.data.user), onSuccess: sync });
}
