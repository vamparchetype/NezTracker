// Vercel Function: semua request /api/* diarahkan ke sini (lihat vercel.json).
// Express app yang sama dengan server lokal; route-nya tetap di-mount di /api.
export { app as default } from '../backend/src/app.js';
