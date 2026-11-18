import { Router } from 'express';
import * as tasks from '../controllers/task.controller.js';
import * as reminders from '../controllers/reminder.controller.js';
import * as notifications from '../controllers/notification.controller.js';
import { validate } from '../middlewares/validate.js';
import { requireStudent } from '../middlewares/requireAdmin.js';
import { uuidParam } from '../validations/common.schema.js';
import { createTaskSchema, listTaskQuery, updateStatusSchema, updateTaskSchema } from '../validations/task.schema.js';
import { createReminderSchema } from '../validations/reminder.schema.js';

// Dipasang setelah verifyToken. Fitur tugas khusus role "user".
const router = Router();
const idParam = { params: uuidParam('id') };

router.get('/dashboard', requireStudent, tasks.dashboard);

router.get('/tasks', requireStudent, validate({ query: listTaskQuery }), tasks.listTasks);
router.post('/tasks', requireStudent, validate({ body: createTaskSchema }), tasks.createTask);
router.get('/tasks/:id', requireStudent, validate(idParam), tasks.getTask);
router.patch('/tasks/:id', requireStudent, validate({ ...idParam, body: updateTaskSchema }), tasks.updateTask);
router.patch(
  '/tasks/:id/status',
  requireStudent,
  validate({ ...idParam, body: updateStatusSchema }),
  tasks.updateTaskStatus,
);
router.delete('/tasks/:id', requireStudent, validate(idParam), tasks.deleteTask);

router.get('/tasks/:id/reminders', requireStudent, validate(idParam), reminders.listReminders);
router.post(
  '/tasks/:id/reminders',
  requireStudent,
  validate({ ...idParam, body: createReminderSchema }),
  reminders.createReminder,
);
router.delete('/reminders/:id', requireStudent, validate(idParam), reminders.deleteReminder);

router.get('/notifications', notifications.listNotifications);
router.patch('/notifications/read-all', notifications.markAllRead);
router.patch('/notifications/:id/read', validate(idParam), notifications.markRead);

export default router;
