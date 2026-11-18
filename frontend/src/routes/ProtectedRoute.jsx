import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { homeFor } from '@/hooks/useAuth';

// Mahasiswa dari login Google belum punya NIM sampai mengisi layar "Lengkapi profil"
export const needsNim = (user) => user?.role === 'user' && !user.nim;

// Pisahkan rute Mahasiswa dan Admin (RBAC di sisi UI; backend tetap memverifikasi)
export function ProtectedRoute({ role }) {
  const { user, status } = useAuthStore();
  const location = useLocation();

  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  if (needsNim(user)) return <Navigate to="/lengkapi-profil" replace />;
  return <Outlet />;
}

export function GuestRoute() {
  const { user, status } = useAuthStore();
  if (status === 'authenticated') return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

// Hanya untuk mahasiswa yang belum mengisi NIM
export function NeedsNimRoute() {
  const { user, status } = useAuthStore();
  if (status !== 'authenticated') return <Navigate to="/login" replace />;
  if (!needsNim(user)) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}
