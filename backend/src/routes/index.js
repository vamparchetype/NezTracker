import { Router } from 'express';
import authRoutes from './auth.routes.js';
import studentRoutes from './student.routes.js';
import profileRoutes from './profile.routes.js';
import adminRoutes from './admin.routes.js';
import { listCourses } from '../controllers/course.controller.js';
import { verifyToken } from '../middlewares/verifyToken.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);

router.use(verifyToken);
router.get('/courses', listCourses);
router.use('/profile', profileRoutes);
router.use('/admin', adminRoutes);
router.use('/', studentRoutes);

export default router;
