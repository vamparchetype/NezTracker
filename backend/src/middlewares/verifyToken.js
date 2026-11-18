import { verifyAccessToken } from '../utils/tokens.js';
import { unauthorized } from '../utils/httpError.js';

export const verifyToken = (req, _res, next) => {
  const token = req.cookies?.access_token;
  if (!token) return next(unauthorized());
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(unauthorized());
  }
};
