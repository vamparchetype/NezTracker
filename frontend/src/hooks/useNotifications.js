import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { island } from '@/store/islandStore';

// Polling 30 detik; notifikasi baru juga muncul sebagai Dynamic Island
export function useNotifications() {
  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then((r) => r.data),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });

  const seen = useRef(null);
  useEffect(() => {
    const list = query.data?.notifications;
    if (!list) return;
    if (seen.current === null) {
      seen.current = new Set(list.map((n) => n.id));
      return;
    }
    const fresh = list.filter((n) => !n.isRead && !seen.current.has(n.id));
    list.forEach((n) => seen.current.add(n.id));
    if (fresh.length > 2) {
      island({ kind: 'summary', title: `${fresh.length} notifikasi baru`, description: 'Buka ikon lonceng untuk melihat semuanya.' });
      return;
    }
    // Notifikasi tanpa reminder = tugas baru dari admin
    fresh.forEach((n) =>
      island({ kind: n.reminderId ? 'reminder' : 'admin-task', title: n.title, description: n.message }),
    );
  }, [query.data]);

  return query;
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => (id ? api.patch(`/notifications/${id}/read`) : api.patch('/notifications/read-all')),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
