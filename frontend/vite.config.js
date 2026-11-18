import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          data: ['@tanstack/react-query', 'axios', 'zustand'],
          ui: ['radix-ui', 'framer-motion', 'lucide-react', 'sonner'],
          forms: ['react-hook-form', '@hookform/resolvers', 'zod', 'date-fns'],
        },
      },
    },
  },
  server: {
    port: 5173,
    // Proxy ke backend agar cookie HttpOnly tetap same-origin saat development
    proxy: { '/api': { target: process.env.API_PROXY_TARGET || 'http://localhost:4000', changeOrigin: true } },
  },
});
