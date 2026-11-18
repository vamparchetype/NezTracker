import axios from 'axios';

// Token disimpan di HttpOnly cookie oleh backend; frontend tidak pernah memegang token (SECURITY A02)
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15000,
});

let refreshing = null;
let onSessionExpired = () => {};
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn;
};

const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/google', '/auth/password'];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const skip = NO_REFRESH.some((p) => original?.url?.startsWith(p));

    if (status === 401 && original && !original._retry && !skip) {
      original._retry = true;
      try {
        refreshing ??= api.post('/auth/refresh').finally(() => {
          refreshing = null;
        });
        await refreshing;
        return api(original);
      } catch {
        onSessionExpired();
      }
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (err, fallback = 'Terjadi kesalahan, coba lagi') =>
  err?.response?.data?.message || (err?.code === 'ECONNABORTED' ? 'Server tidak merespons' : null) ||
  (err?.message === 'Network Error' ? 'Tidak dapat terhubung ke server' : fallback);

// Sisa detik tunggu dari respons 429 kirim kode OTP (null jika tidak ada)
export const retryAfterSec = (err) => err?.response?.data?.errors?.retryAfterSec ?? null;

// Email tersamar untuk ditampilkan, mis. n***@gmail.com (sama dengan backend)
export const maskEmail = (email = '') => {
  const [local = '', domain = ''] = email.split('@');
  return `${local.slice(0, 1)}${'*'.repeat(Math.max(local.length - 1, 3))}@${domain}`;
};

// Error per field dari backend (Zod) → react-hook-form setError
export const applyFieldErrors = (err, setError) => {
  const list = err?.response?.data?.errors;
  if (!Array.isArray(list)) return false;
  list.forEach(({ field, message }) => field && setError(field, { message }));
  return list.length > 0;
};
