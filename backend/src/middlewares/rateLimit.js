import rateLimit from 'express-rate-limit';

const message = { message: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' };

// SECURITY A07: maks 5 percobaan gagal / 15 menit / IP
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

export const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

const limiter = (limit, msg = message) =>
  rateLimit({ windowMs: 15 * 60 * 1000, limit, standardHeaders: 'draft-7', legacyHeaders: false, message: msg });

// Login Google: token diverifikasi ke Google, batasi agar tidak disalahgunakan
export const googleLimiter = limiter(20);
// Lupa password publik: kirim kode & coba kode (cegah spam email dan tebak kode)
export const forgotLimiter = limiter(5, { message: 'Terlalu sering meminta kode. Coba lagi dalam 15 menit.' });
export const resetLimiter = limiter(10);
// OTP dari Profil (sudah login)
export const otpLimiter = limiter(10);

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Terlalu banyak permintaan, pelan-pelan ya.' },
});
