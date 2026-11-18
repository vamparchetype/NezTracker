import { create } from 'zustand';

const MAX_QUEUE = 4;
let seq = 0;

/**
 * Antrian popup "Dynamic Island". Tampil satu per satu oleh <DynamicIsland />.
 * kind: welcome | task | admin-task | reminder-set | reminder | summary
 */
export const useIslandStore = create((set) => ({
  queue: [],
  push: (item) => set((s) => ({ queue: [...s.queue, { id: ++seq, ...item }].slice(-MAX_QUEUE) })),
  shift: () => set((s) => ({ queue: s.queue.slice(1) })),
}));

// Dipanggil dari mana saja, seperti toast(): island({ kind, title, description })
export const island = (item) => useIslandStore.getState().push(item);

// Sapaan setelah login / daftar / lengkapi NIM (bukan saat sesi dipulihkan)
export const welcomeIsland = (user) =>
  island({
    kind: 'welcome',
    title: `Selamat datang, ${user.name.split(' ')[0]}!`,
    description: user.role === 'admin' ? 'Mode Administrator aktif.' : 'Semoga tugasmu lancar hari ini.',
  });
