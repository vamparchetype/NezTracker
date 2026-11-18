import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Sidebar desktop (>= lg): lebar penuh atau rail ikon. Pilihan diingat di localStorage.
export const useSidebarStore = create(
  persist(
    (set) => ({
      collapsed: false,
      toggle: () => set((s) => ({ collapsed: !s.collapsed })),
    }),
    { name: 'tt-sidebar' },
  ),
);
