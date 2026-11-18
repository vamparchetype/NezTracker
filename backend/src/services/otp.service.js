// Kode OTP 6 digit untuk reset / buat password (lihat docs/superpowers/specs/2026-11-18-google-login-otp-profile-design.md §6.6)
import crypto from 'node:crypto';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { hashToken } from '../utils/tokens.js';

export const OTP_TTL_MIN = 10;
export const OTP_COOLDOWN_SEC = 60;
const OTP_MAX_ATTEMPTS = 5;
const OTP_MAX_SENDS = 3;
const OTP_SEND_WINDOW_MS = 15 * 60 * 1000;

// Hash HMAC dengan secret server: kode asli tidak pernah disimpan
const hashCode = (code) => hashToken(`otp:${code}`);

const sameHash = (a, b) => {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/**
 * Sisa detik sebelum user boleh minta kode lagi (0 = boleh).
 * Aturan: jeda 60 detik antar kiriman, maksimal 3 kiriman per 15 menit.
 */
export async function otpWaitSeconds(userId, now = new Date()) {
  const recent = await prisma.emailOtp.findMany({
    where: { userId, createdAt: { gte: new Date(now.getTime() - OTP_SEND_WINDOW_MS) } },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });
  if (!recent.length) return 0;
  const cooldown = Math.ceil((recent[0].createdAt.getTime() + OTP_COOLDOWN_SEC * 1000 - now.getTime()) / 1000);
  if (recent.length >= OTP_MAX_SENDS) {
    const oldest = recent[recent.length - 1].createdAt.getTime();
    return Math.max(cooldown, Math.ceil((oldest + OTP_SEND_WINDOW_MS - now.getTime()) / 1000), 1);
  }
  return Math.max(cooldown, 0);
}

/** Buat kode baru; kode lama yang belum terpakai langsung kedaluwarsa. Mengembalikan kode asli untuk dikirim. */
export async function issueOtp(userId) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const now = new Date();
  await prisma.$transaction([
    // Baris di luar jendela 15 menit tidak lagi dibutuhkan untuk batas kirim
    prisma.emailOtp.deleteMany({ where: { userId, createdAt: { lt: new Date(now.getTime() - OTP_SEND_WINDOW_MS) } } }),
    // Hanya kode terbaru yang berlaku; baris lama tetap ada agar batas kirim terhitung
    prisma.emailOtp.updateMany({ where: { userId, usedAt: null, expiresAt: { gt: now } }, data: { expiresAt: now } }),
    prisma.emailOtp.create({
      data: { userId, codeHash: hashCode(code), expiresAt: new Date(now.getTime() + OTP_TTL_MIN * 60 * 1000) },
    }),
  ]);
  return code;
}

const invalidCode = () => new HttpError(400, 'Kode salah atau sudah kedaluwarsa', [{ field: 'code', message: 'Kode salah atau sudah kedaluwarsa' }]);

/**
 * Cek kode untuk user. Benar: kode ditandai terpakai (sekali pakai). Salah: percobaan bertambah,
 * setelah 5 kali salah kode hangus. Melempar 400 dengan pesan yang sama untuk semua kegagalan.
 */
export async function consumeOtp(userId, code) {
  if (!userId) throw invalidCode();
  const otp = await prisma.emailOtp.findFirst({
    where: { userId, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!otp || otp.attempts >= OTP_MAX_ATTEMPTS) throw invalidCode();

  if (!sameHash(otp.codeHash, hashCode(code))) {
    await prisma.emailOtp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    throw invalidCode();
  }

  // updateMany + syarat usedAt null: dua permintaan bersamaan tidak bisa memakai kode yang sama
  const { count } = await prisma.emailOtp.updateMany({
    where: { id: otp.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (count !== 1) throw invalidCode();
}

/** Email tersamar untuk ditampilkan, mis. n***@gmail.com */
export const maskEmail = (email) => {
  const [local, domain] = email.split('@');
  return `${local.slice(0, 1)}${'*'.repeat(Math.max(local.length - 1, 3))}@${domain}`;
};
