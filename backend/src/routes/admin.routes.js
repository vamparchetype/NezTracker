import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import { validate } from '../middlewares/validate.js';
import { requireAdmin } from '../middlewares/requireAdmin.js';
import { uuidParam } from '../validations/common.schema.js';
import {
  adminTaskSchema,
  adminTaskUpdateSchema,
  courseIdParam,
  courseSchema,
  courseUpdateSchema,
  createUserSchema,
  listUsersAdminQuery,
  updateUserSchema,
} from '../validations/admin.schema.js';

const router = Router();
router.use(requireAdmin);

const userParam = { params: uuidParam('userId') };
const idParam = { params: uuidParam('id') };
const courseParam = { params: courseIdParam };

router.get('/stats', admin.stats);

// Pengguna
router.get('/users', validate({ query: listUsersAdminQuery }), admin.listUsers);
router.post('/users', validate({ body: createUserSchema }), admin.createUser);
router.patch('/users/:userId', validate({ ...userParam, body: updateUserSchema }), admin.updateUser);
router.delete('/users/:userId', validate(userParam), admin.deleteUser);
// Pemantauan dashboard mahasiswa tetap hanya-baca
router.get('/users/:userId/dashboard', validate(userParam), admin.inspectUser);

// Mata kuliah
router.get('/courses', admin.listCourses);
router.post('/courses', validate({ body: courseSchema }), admin.createCourse);
router.patch('/courses/:id', validate({ ...courseParam, body: courseUpdateSchema }), admin.updateCourse);
router.delete('/courses/:id', validate(courseParam), admin.deleteCourse);

// Tugas untuk semua mahasiswa
router.get('/tasks', admin.listAdminTasks);
router.post('/tasks', validate({ body: adminTaskSchema }), admin.createAdminTask);
router.patch('/tasks/:id', validate({ ...idParam, body: adminTaskUpdateSchema }), admin.updateAdminTask);
router.delete('/tasks/:id', validate(idParam), admin.deleteAdminTask);

export default router;
