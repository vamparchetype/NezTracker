import { createBrowserRouter, Navigate } from 'react-router-dom';
import { GuestRoute, NeedsNimRoute, ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { useAuthStore } from '@/store/authStore';
import { homeFor } from '@/hooks/useAuth';

// Halaman dimuat on-demand (code splitting) agar muat awal cepat
const page = (loader) => () => loader().then((m) => ({ Component: m.default }));

function RootRedirect() {
  const { user, status } = useAuthStore();
  return <Navigate to={status === 'authenticated' ? homeFor(user) : '/login'} replace />;
}

export const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', lazy: page(() => import('@/pages/auth/Login')) },
          { path: '/register', lazy: page(() => import('@/pages/auth/Register')) },
          { path: '/lupa-password', lazy: page(() => import('@/pages/auth/ForgotPassword')) },
        ],
      },
    ],
  },
  {
    element: <NeedsNimRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: '/lengkapi-profil', lazy: page(() => import('@/pages/auth/CompleteProfile')) }],
      },
    ],
  },
  {
    element: <ProtectedRoute role="user" />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', lazy: page(() => import('@/pages/student/Dashboard')) },
          { path: '/tasks', lazy: page(() => import('@/pages/student/Tasks')) },
          { path: '/schedule', lazy: page(() => import('@/pages/student/Schedule')) },
          { path: '/profile', lazy: page(() => import('@/pages/student/Profile')) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute role="admin" />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/admin', lazy: page(() => import('@/pages/admin/AdminDashboard')) },
          { path: '/admin/users', lazy: page(() => import('@/pages/admin/Users')) },
          { path: '/admin/users/:userId', lazy: page(() => import('@/pages/admin/InspectUser')) },
          { path: '/admin/tasks', lazy: page(() => import('@/pages/admin/AdminTasks')) },
          { path: '/admin/courses', lazy: page(() => import('@/pages/admin/Courses')) },
          { path: '/admin/profile', lazy: page(() => import('@/pages/student/Profile')) },
        ],
      },
    ],
  },
  { path: '*', lazy: page(() => import('@/pages/NotFound')) },
]);
