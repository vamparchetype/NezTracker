import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, setSessionExpiredHandler } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { FullPageLoader } from '@/components/common/FullPageLoader';

// Cek sesi saat aplikasi dibuka (GET /auth/me), lalu render router
export function AuthBootstrap({ children }) {
  const status = useAuthStore((s) => s.status);
  const qc = useQueryClient();

  useEffect(() => {
    setSessionExpiredHandler(() => {
      useAuthStore.getState().clear();
      qc.clear();
    });
    api
      .get('/auth/me')
      .then((r) => useAuthStore.getState().setUser(r.data.user))
      .catch(() => useAuthStore.getState().clear());
  }, [qc]);

  if (status === 'loading') return <FullPageLoader />;
  return children;
}
