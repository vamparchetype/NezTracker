import { forbidden } from '../utils/httpError.js';
import { logger } from '../config/logger.js';

export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== 'admin') {
    logger.warn({ userId: req.user?.id, path: req.originalUrl }, 'Akses admin ditolak');
    return next(forbidden('Halaman ini khusus Administrator'));
  }
  next();
};

// Mahasiswa saja (admin tidak mengelola tugas)
export const requireStudent = (req, _res, next) => {
  if (req.user?.role !== 'user') return next(forbidden('Fitur ini khusus Mahasiswa'));
  next();
};
