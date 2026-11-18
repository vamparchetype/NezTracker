import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.js';
import { verifyToken } from '../middlewares/verifyToken.js';
import { forgotLimiter, googleLimiter, loginLimiter, registerLimiter, resetLimiter } from '../middlewares/rateLimit.js';
import {
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validations/auth.schema.js';

const router = Router();

router.post('/register', registerLimiter, validate({ body: registerSchema }), auth.register);
router.post('/login', loginLimiter, validate({ body: loginSchema }), auth.login);
router.post('/google', googleLimiter, validate({ body: googleLoginSchema }), auth.googleLogin);
router.post('/password/forgot', forgotLimiter, validate({ body: forgotPasswordSchema }), auth.forgotPassword);
router.post('/password/reset', resetLimiter, validate({ body: resetPasswordSchema }), auth.resetPassword);
router.post('/refresh', auth.refresh);
router.post('/logout', auth.logout);
router.get('/me', verifyToken, auth.me);

export default router;
