import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const systemDark = () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;

const apply = (theme) => {
  const resolved = theme === 'system' ? (systemDark() ? 'dark' : 'light') : theme;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  return resolved;
};

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'light', // light | dark | system
      resolved: 'light',
      setTheme: (theme) => set({ theme, resolved: apply(theme) }),
      init: () => set((s) => ({ resolved: apply(s.theme) })),
    }),
    { name: 'tt-theme', partialize: (s) => ({ theme: s.theme }) },
  ),
);
