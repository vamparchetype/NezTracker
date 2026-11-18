import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { HttpError, asyncHandler, badRequest, conflict, unauthorized } from '../utils/httpError.js';
import { sendOtpEmail } from '../services/mail.service.js';
import { OTP_TTL_MIN, consumeOtp, issueOtp, otpWaitSeconds } from '../services/otp.service.js';
import {
  REFRESH_TTL_SEC,
  clearAuthCookies,
  generateRefreshToken,
  hashToken,
  setAuthCookies,
  signAccessToken,
} from '../utils/tokens.js';
import { publicUser } from '../utils/serialize.js';
import { giveAdminTasksToStudent } from '../services/adminTask.service.js';

const SALT_ROUNDS = 12; // SECURITY A02
// Hash dummy agar waktu respons login sama walau user tidak ada
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', SALT_ROUNDS);

async function issueSession(res, user) {
  const refreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_SEC * 1000),
    },
  });
  setAuthCookies(res, signAccessToken(user), refreshToken);
}

export const register = asyncHandler(async (req, res) => {
  const { name, nim, email, password } = req.body;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { nim }] },
    select: { email: true, nim: true },
  });
  if (existing) {
    throw conflict(existing.email === email ? 'Email sudah terdaftar' : 'NIM sudah terdaftar');
  }

  const user = await prisma.user.create({
    data: { name, nim, email, passwordHash: await bcrypt.hash(password, SALT_ROUNDS), role: 'user' },
  });
  logger.info({ userId: user.id }, 'Registrasi mahasiswa baru');
  await giveAdminTasksToStudent(user.id);

  await issueSession(res, user);
  res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const isEmail = identifier.includes('@');

  const user = await prisma.user.findFirst({
    where: isEmail ? { email: identifier.toLowerCase() } : { nim: identifier },
  });

  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    logger.warn({ ip: req.ip, identifierType: isEmail ? 'email' : 'nim' }, 'Login gagal');
    throw unauthorized('Email/NIM atau password salah');
  }

  await issueSession(res, user);
  logger.info({ userId: user.id, role: user.role }, 'Login berhasil');
  res.json({ user: publicUser(user) });
});

// Rotasi refresh token: token lama dicabut, token baru diterbitkan
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (!token) throw unauthorized();

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    // Token yang sudah dicabut dipakai lagi = indikasi pencurian; cabut semua sesi user
    if (stored?.revokedAt) {
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      logger.warn({ userId: stored.userId }, 'Refresh token lama dipakai ulang, semua sesi dicabut');
    }
    clearAuthCookies(res);
    throw unauthorized();
  }

  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  await issueSession(res, stored.user);
  res.json({ user: publicUser(stored.user) });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (token) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  clearAuthCookies(res);
  res.json({ message: 'Berhasil keluar' });
});

export const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw unauthorized();
  res.json({ user: publicUser(user) });
});

// ===== Login Google (Google Identity Services) =====
const googleClient = new OAuth2Client();

async function verifyGoogleToken(credential) {
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.GOOGLE_CLIENT_ID });
    return ticket.getPayload();
  } catch (err) {
    logger.warn({ err: err.message }, 'Token Google ditolak');
    throw unauthorized('Login Google gagal, coba lagi');
  }
}

const googleName = (payload, email) => {
  const name = (payload.name ?? '').trim().slice(0, 100);
  return name.length >= 2 ? name : email.split('@')[0].slice(0, 100);
};

/**
 * Cari user Google → tautkan ke akun dengan email sama → atau buat akun mahasiswa baru (NIM diisi nanti).
 * Anti pre-hijacking: menautkan ke akun yang emailnya belum terverifikasi mengosongkan password lama
 * dan mencabut semua sesinya, karena password itu mungkin dibuat orang lain yang mendaftar duluan.
 */
async function resolveGoogleUser(payload) {
  const email = payload.email.toLowerCase();
  const byGoogle = await prisma.user.findUnique({ where: { googleId: payload.sub } });
  if (byGoogle) return { user: byGoogle, created: false, passwordCleared: false };

  const byEmail = await prisma.user.findUnique({ where: { email } });
  if (byEmail) {
    if (byEmail.googleId) throw conflict('Email ini sudah tertaut ke akun Google lain');
    const passwordCleared = Boolean(byEmail.passwordHash && !byEmail.emailVerifiedAt);
    const [user] = await prisma.$transaction([
      prisma.user.update({
        where: { id: byEmail.id },
        data: {
          googleId: payload.sub,
          emailVerifiedAt: byEmail.emailVerifiedAt ?? new Date(),
          ...(passwordCleared ? { passwordHash: null } : {}),
        },
      }),
      ...(passwordCleared
        ? [prisma.refreshToken.updateMany({ where: { userId: byEmail.id, revokedAt: null }, data: { revokedAt: new Date() } })]
        : []),
    ]);
    logger.info({ userId: user.id, passwordCleared }, 'Akun ditautkan ke Google');
    return { user, created: false, passwordCleared };
  }

  try {
    const user = await prisma.user.create({
      data: {
        name: googleName(payload, email),
        email,
        nim: null,
        passwordHash: null,
        googleId: payload.sub,
        emailVerifiedAt: new Date(),
        role: 'user',
      },
    });
    logger.info({ userId: user.id }, 'Registrasi mahasiswa baru lewat Google');
    await giveAdminTasksToStudent(user.id);
    return { user, created: true, passwordCleared: false };
  } catch (err) {
    // Dua klik bersamaan: akun sudah dibuat permintaan lain
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      const user = await prisma.user.findUnique({ where: { googleId: payload.sub } });
      if (user) return { user, created: false, passwordCleared: false };
    }
    throw err;
  }
}

export const googleLogin = asyncHandler(async (req, res) => {
  if (!env.GOOGLE_CLIENT_ID) throw new HttpError(503, 'Login Google belum dikonfigurasi');
  const payload = await verifyGoogleToken(req.body.credential);
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw unauthorized('Email akun Google belum terverifikasi');
  }
  if (payload.email.length > 100) throw badRequest('Email terlalu panjang');

  const { user, created, passwordCleared } = await resolveGoogleUser(payload);
  await issueSession(res, user);
  logger.info({ userId: user.id, role: user.role, created }, 'Login Google berhasil');
  res.json({ user: publicUser(user), created, passwordCleared });
});

// ===== Lupa password (publik) =====
const FORGOT_MESSAGE = 'Jika email terdaftar, kode sudah dikirim. Periksa juga folder spam.';

// Respons dikirim dulu, pengiriman kode berjalan di belakang: waktu respons sama
// untuk email terdaftar maupun tidak (tidak membocorkan email mana yang punya akun)
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  res.json({ message: FORGOT_MESSAGE });

  try {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true } });
    if (!user) return;
    if ((await otpWaitSeconds(user.id)) > 0) return;
    const code = await issueOtp(user.id);
    await sendOtpEmail({ to: user.email, name: user.name, code, minutes: OTP_TTL_MIN });
    logger.info({ userId: user.id }, 'Kode reset password dikirim');
  } catch (err) {
    logger.error({ err }, 'Gagal memproses lupa password');
  }
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, code, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerifiedAt: true } });
  await consumeOtp(user?.id, code);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(newPassword, SALT_ROUNDS), emailVerifiedAt: user.emailVerifiedAt ?? new Date() },
    }),
    // Reset dari halaman Login: keluarkan semua sesi
    prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
    prisma.emailOtp.deleteMany({ where: { userId: user.id, usedAt: null } }),
  ]);
  logger.info({ userId: user.id }, 'Password direset lewat OTP');
  res.json({ message: 'Password diperbarui. Silakan masuk.' });
});
