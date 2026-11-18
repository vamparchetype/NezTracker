import { create } from 'zustand';

// Hanya data profil di memori. Token tetap di HttpOnly cookie.
export const useAuthStore = create((set) => ({
  user: null,
  status: 'loading', // loading | authenticated | guest
  setUser: (user) => set({ user, status: user ? 'authenticated' : 'guest' }),
  clear: () => set({ user: null, status: 'guest' }),
}));
