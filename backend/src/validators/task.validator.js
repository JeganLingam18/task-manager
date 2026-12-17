const { z } = require('zod');
const { todayString, toDbDate } = require('../utils/date');

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
const MAX_INT = 2147483647; // biggest ID PostgreSQL "integer" can hold

// ---------- Reusable fields ----------
const titleField = z
  .string({ message: 'Title is required' })
  .trim()
  .min(1, 'Title is required')
  .max(200, 'Title must be 200 characters or less');

const descriptionField = z
  .string({ message: 'Description must be text' })
  .trim()
  .max(2000, 'Description must be 2000 characters or less');

const assignedToField = z
  .number({ message: 'assignedTo must be a user ID (number)' })
  .int('assignedTo must be a whole number')
  .positive('assignedTo must be a valid user ID')
  .max(MAX_INT, 'assignedTo is not a valid user ID');

const priorityField = z.enum(PRIORITIES, {
  message: 'Priority must be one of: LOW, MEDIUM, HIGH',
});

const statusField = z.enum(STATUSES, {
  message: 'Status must be one of: PENDING, IN_PROGRESS, COMPLETED',
});

// Checks format AND that the date really exists (e.g. rejects 2026-02-30)
const dueDateFormat = z
  .string({ message: 'Due date is required' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
  .refine((value) => {
    const d = toDbDate(value);
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }, 'Due date is not a valid date');

// ---------- Schemas ----------

// POST /api/tasks
const createTaskSchema = z.object({
  title: titleField,
  description: descriptionField.optional(),
  assignedTo: assignedToField,
  priority: priorityField.optional(), // DB default: MEDIUM
  status: statusField.optional(),     // DB default: PENDING
  dueDate: dueDateFormat.refine(
    (value) => value >= todayString(),
    'Due date cannot be in the past'
  ),
});

// PUT/PATCH /api/tasks/:id  - every field optional, but at least one required
// (the "past due date" check for edits is done in the controller)
const updateTaskSchema = z
  .object({
    title: titleField.optional(),
    description: descriptionField.optional(),
    assignedTo: assignedToField.optional(),
    priority: priorityField.optional(),
    status: statusField.optional(),
    dueDate: dueDateFormat.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

// PATCH /api/tasks/:id/status
const updateStatusSchema = z.object({
  status: statusField,
});

// GET /api/tasks?search=&status=&priority=&sortBy=&order=&page=&limit=
const listTasksQuerySchema = z.object({
  search: z.string().trim().max(100, 'Search text is too long').optional(),
  status: statusField.optional(),
  priority: priorityField.optional(),
  sortBy: z
    .enum(['createdAt', 'dueDate'], { message: 'sortBy must be createdAt or dueDate' })
    .default('createdAt'),
  order: z
    .enum(['asc', 'desc'], { message: 'order must be asc or desc' })
    .default('desc'),
  page: z.coerce
    .number({ message: 'page must be a number' })
    .int('page must be a whole number')
    .min(1, 'page must be 1 or greater')
    .default(1),
  limit: z.coerce
    .number({ message: 'limit must be a number' })
    .int('limit must be a whole number')
    .min(1, 'limit must be 1 or greater')
    .max(100, 'limit cannot be more than 100')
    .default(10),
});

// /api/tasks/:id
const idParamSchema = z.object({
  id: z.coerce
    .number({ message: 'Task ID must be a number' })
    .int('Task ID must be a whole number')
    .positive('Task ID must be a positive number')
    .max(MAX_INT, 'Task ID is not valid'),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  updateStatusSchema,
  listTasksQuerySchema,
  idParamSchema,
};