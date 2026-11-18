import multer from 'multer';
import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/httpError.js';
import { logger } from '../config/logger.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
};

// SECURITY A05: jangan kirim detail error mentah ke client
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.details ? { errors: err.details } : {}) });
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran file maksimal 2 MB' : 'Upload file gagal';
    return res.status(400).json({ message });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Data tidak ditemukan' });
    if (err.code === 'P2002') return res.status(409).json({ message: 'Data sudah ada (duplikat)' });
    if (err.code === 'P2003') return res.status(400).json({ message: 'Data terkait tidak ditemukan atau masih dipakai' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON tidak valid' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Payload terlalu besar' });
  }

  logger.error({ err, path: req.originalUrl, method: req.method }, 'Unhandled error');
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
};
