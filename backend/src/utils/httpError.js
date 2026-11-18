export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (msg, details) => new HttpError(400, msg, details);
export const unauthorized = (msg = 'Sesi tidak valid, silakan login kembali') => new HttpError(401, msg);
export const forbidden = (msg = 'Akses ditolak') => new HttpError(403, msg);
export const notFound = (msg = 'Data tidak ditemukan') => new HttpError(404, msg);
export const conflict = (msg) => new HttpError(409, msg);

// Bungkus handler async agar error diteruskan ke errorHandler
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
