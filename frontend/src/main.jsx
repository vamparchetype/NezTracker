import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GoogleOAuthProvider } from '@react-oauth/google';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/jetbrains-mono/500.css';
import './index.css';
import { router } from '@/routes/router';
import { Toaster } from '@/components/ui/sonner';
import { DynamicIsland } from '@/components/common/DynamicIsland';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthBootstrap } from '@/routes/AuthBootstrap';
import { useThemeStore } from '@/store/themeStore';

useThemeStore.getState().init();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: (count, err) => count < 2 && ![401, 403, 404].includes(err?.response?.status),
    },
  },
});

const app = (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider delayDuration={200}>
      <AuthBootstrap>
        <RouterProvider router={router} />
      </AuthBootstrap>
      <Toaster position="top-right" richColors={false} />
      <DynamicIsland />
    </TooltipProvider>
  </QueryClientProvider>
);

// Script Google Identity Services hanya dimuat jika Client ID diisi
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {googleClientId ? (
      <GoogleOAuthProvider clientId={googleClientId} locale="id">
        {app}
      </GoogleOAuthProvider>
    ) : (
      app
    )}
  </StrictMode>,
);
