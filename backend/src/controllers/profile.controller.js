import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { prisma } from '../config/prisma.js';
import { supabase } from '../config/supabase.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { HttpError, asyncHandler, badRequest, conflict, unauthorized } from '../utils/httpError.js';
import { publicUser } from '../utils/serialize.js';
import { hashToken } from '../utils/tokens.js';
import { sendOtpEmail } from '../services/mail.service.js';
import { OTP_COOLDOWN_SEC, OTP_TTL_MIN, consumeOtp, issueOtp, maskEmail, otpWaitSeconds } from '../services/otp.service.js';

// SECURITY A08: hanya gambar, maks 2 MB, disimpan di memori lalu ke Supabase Storage
const MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (MIME_EXT[file.mimetype]) cb(null, true);
    else cb(badRequest('Format foto harus JPG, PNG, atau WEBP'));
  },
}).single('avatar');

// Cek magic bytes agar file .exe yang di-rename .png tetap ditolak
const sniffImage = (buf) => {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  return null;
};

export const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { _count: { select: { tasks: true } } },
  });
  if (!user) throw unauthorized();
  res.json({ user: { ...publicUser(user), taskCount: user._count.tasks } });
});

// Hanya nama & NIM; email dikunci (validasi menolak field email)
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, nim } = req.body;
  if (nim) {
    const clash = await prisma.user.findFirst({ where: { id: { not: req.user.id }, nim }, select: { id: true } });
    if (clash) throw conflict('NIM sudah dipakai akun lain');
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { ...(name !== undefined ? { name } : {}), ...(nim !== undefined ? { nim } : {}) },
  });
  res.json({ user: publicUser(user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw unauthorized();
  if (!user.passwordHash) throw badRequest('Akun belum punya password. Buat password lewat kode email.');

  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw badRequest('Password lama salah', [{ field: 'currentPassword', message: 'Password lama salah' }]);
  }

  const currentRefresh = req.cookies?.refresh_token;
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(newPassword, 12) } }),
    // Cabut sesi lain, pertahankan sesi saat ini
    prisma.refreshToken.updateMany({
      where: {
        userId: user.id,
        revokedAt: null,
        ...(currentRefresh ? { tokenHash: { not: hashToken(currentRefresh) } } : {}),
      },
      data: { revokedAt: new Date() },
    }),
  ]);
  logger.info({ userId: user.id }, 'Password diganti');
  res.json({ message: 'Password berhasil diganti' });
});

// Lupa password lama / buat password (akun Google): kode dikirim ke email akun sendiri
export const sendPasswordOtp = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, name: true, email: true } });
  if (!user) throw unauthorized();

  const wait = await otpWaitSeconds(user.id);
  if (wait > 0) throw new HttpError(429, `Tunggu ${wait} detik sebelum meminta kode lagi`, { retryAfterSec: wait });

  const code = await issueOtp(user.id);
  try {
    await sendOtpEmail({ to: user.email, name: user.name, code, minutes: OTP_TTL_MIN });
  } catch (err) {
    logger.error({ err, userId: user.id }, 'Gagal mengirim email OTP');
    throw new HttpError(502, 'Gagal mengirim email, coba lagi');
  }
  logger.info({ userId: user.id }, 'Kode password dikirim dari Profil');
  res.json({ message: `Kode dikirim ke ${maskEmail(user.email)}`, email: maskEmail(user.email), cooldownSec: OTP_COOLDOWN_SEC });
});

export const resetPasswordWithOtp = asyncHandler(async (req, res) => {
  const { code, newPassword } = req.body;
  const current = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, emailVerifiedAt: true } });
  if (!current) throw unauthorized();
  await consumeOtp(current.id, code);

  const currentRefresh = req.cookies?.refresh_token;
  const [user] = await prisma.$transaction([
    prisma.user.update({
      where: { id: current.id },
      data: { passwordHash: await bcrypt.hash(newPassword, 12), emailVerifiedAt: current.emailVerifiedAt ?? new Date() },
    }),
    // Cabut sesi lain, pertahankan sesi saat ini (sama seperti ganti password)
    prisma.refreshToken.updateMany({
      where: {
        userId: current.id,
        revokedAt: null,
        ...(currentRefresh ? { tokenHash: { not: hashToken(currentRefresh) } } : {}),
      },
      data: { revokedAt: new Date() },
    }),
    prisma.emailOtp.deleteMany({ where: { userId: current.id, usedAt: null } }),
  ]);
  logger.info({ userId: user.id }, 'Password diatur lewat OTP dari Profil');
  res.json({ user: publicUser(user), message: 'Password berhasil disimpan' });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) throw badRequest('File foto wajib diunggah');

  const realType = sniffImage(file.buffer);
  if (!realType || realType !== file.mimetype) throw badRequest('File bukan gambar yang valid');

  // Nama file acak (UUID) di folder milik user: cegah path traversal & penimpaan
  const path = `${req.user.id}/${crypto.randomUUID()}.${MIME_EXT[realType]}`;
  const bucket = supabase.storage.from(env.SUPABASE_AVATAR_BUCKET);

  const { error } = await bucket.upload(path, file.buffer, { contentType: realType, upsert: false });
  if (error) {
    logger.error({ err: error }, 'Upload avatar gagal');
    throw new Error('Upload avatar gagal');
  }

  const old = await prisma.user.findUnique({ where: { id: req.user.id }, select: { avatarUrl: true } });
  const { data } = bucket.getPublicUrl(path);
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { avatarUrl: data.publicUrl } });

  // Hapus avatar lama (best effort)
  const marker = `/object/public/${env.SUPABASE_AVATAR_BUCKET}/`;
  if (old?.avatarUrl?.includes(marker)) {
    const oldPath = old.avatarUrl.split(marker)[1];
    if (oldPath?.startsWith(`${req.user.id}/`)) {
      bucket.remove([oldPath]).catch(() => {});
    }
  }

  res.json({ user: publicUser(user) });
});

export const removeAvatar = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { avatarUrl: null } });
  res.json({ user: publicUser(user) });
});
