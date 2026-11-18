import { Router } from 'express';
import * as profile from '../controllers/profile.controller.js';
import { validate } from '../middlewares/validate.js';
import { otpLimiter } from '../middlewares/rateLimit.js';
import { changePasswordSchema, otpPasswordSchema, updateProfileSchema } from '../validations/user.schema.js';

const router = Router();

router.get('/', profile.getProfile);
router.patch('/', validate({ body: updateProfileSchema }), profile.updateProfile);
router.patch('/password', validate({ body: changePasswordSchema }), profile.changePassword);
router.post('/password/otp', otpLimiter, profile.sendPasswordOtp);
router.post('/password/reset', otpLimiter, validate({ body: otpPasswordSchema }), profile.resetPasswordWithOtp);
router.post('/avatar', profile.avatarUpload, profile.uploadAvatar);
router.delete('/avatar', profile.removeAvatar);

export default router;
