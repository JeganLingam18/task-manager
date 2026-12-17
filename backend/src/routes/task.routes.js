const express = require('express');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  createTaskSchema,
  updateTaskSchema,
  updateStatusSchema,
  listTasksQuerySchema,
  idParamSchema,
} = require('../validators/task.validator');
const {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = require('../controllers/task.controller');

const router = express.Router();

// Every task route needs a logged-in user (no token -> 401)
router.use(authenticate);

router.get('/', validate(listTasksQuerySchema, 'query'), listTasks);
router.post('/', requireRole('ADMIN'), validate(createTaskSchema), createTask);

router.get('/:id', validate(idParamSchema, 'params'), getTask);

// Admin-only edits (supports both PUT and PATCH)
router.put('/:id', requireRole('ADMIN'), validate(idParamSchema, 'params'), validate(updateTaskSchema), updateTask);
router.patch('/:id', requireRole('ADMIN'), validate(idParamSchema, 'params'), validate(updateTaskSchema), updateTask);

router.delete('/:id', requireRole('ADMIN'), validate(idParamSchema, 'params'), deleteTask);

// Status change: admin OR the assigned member (checked in the controller)
router.patch('/:id/status', validate(idParamSchema, 'params'), validate(updateStatusSchema), updateTaskStatus);

module.exports = router;