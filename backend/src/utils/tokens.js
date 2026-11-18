import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';

export const ACCESS_TTL_SEC = 15 * 60; // 15 menit
export const REFRESH_TTL_SEC = 7 * 24 * 60 * 60; // 7 hari

export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL_SEC });

export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);

// Refresh token = string acak; yang disimpan di DB hanya hash-nya
export const generateRefreshToken = () => crypto.randomBytes(48).toString('base64url');
export const hashToken = (token) =>
  crypto.createHmac('sha256', env.JWT_REFRESH_SECRET).update(token).digest('hex');

const baseCookie = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'strict',
};

export const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('access_token', accessToken, { ...baseCookie, path: '/', maxAge: ACCESS_TTL_SEC * 1000 });
  res.cookie('refresh_token', refreshToken, { ...baseCookie, path: '/api/auth', maxAge: REFRESH_TTL_SEC * 1000 });
};

export const clearAuthCookies = (res) => {
  res.clearCookie('access_token', { ...baseCookie, path: '/' });
  res.clearCookie('refresh_token', { ...baseCookie, path: '/api/auth' });
};
