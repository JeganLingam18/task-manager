const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { todayString, toDbDate, toDateString } = require('../utils/date');

// Include the assignee's basic info with every task (never the password)
const taskInclude = {
  assignee: { select: { id: true, name: true, email: true } },
};

// Edge case: assigning to a user that doesn't exist (or isn't a team member)
const ensureAssignableUser = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(400, 'Assigned user does not exist');
  }
  if (user.role !== 'MEMBER') {
    throw new AppError(400, 'Tasks can only be assigned to team members');
  }
};

// Loads a task and checks the user is allowed to see it.
// Admin -> any task. Member -> only tasks assigned to them.
const findTaskWithAccess = async (taskId, user) => {
  const task = await prisma.task.findUnique({ where: { id: taskId }, include: taskInclude });

  if (!task) {
    throw new AppError(404, 'Task not found');
  }
  if (user.role !== 'ADMIN' && task.assignedTo !== user.id) {
    // Edge case: member changes the ID in the URL to see someone else's task
    throw new AppError(403, 'You do not have access to this task');
  }
  return task;
};

// POST /api/tasks  (Admin)
const createTask = async (req, res) => {
  const { title, description, assignedTo, priority, status, dueDate } = req.validated.body;

  await ensureAssignableUser(assignedTo);

  const task = await prisma.task.create({
    data: { title, description, assignedTo, priority, status, dueDate: toDbDate(dueDate) },
    include: taskInclude,
  });

  return sendSuccess(res, task, 'Task created successfully', 201);
};

// GET /api/tasks  (Admin: all tasks, Member: only their own)
const listTasks = async (req, res) => {
  const { search, status, priority, sortBy, order, page, limit } = req.validated.query;

  const where = {};

  // Role scoping happens HERE on the server - the frontend can't bypass it
  if (req.user.role !== 'ADMIN') {
    where.assignedTo = req.user.id;
  }
  if (search) {
    where.title = { contains: search, mode: 'insensitive' }; // case-insensitive search
  }
  if (status) where.status = status;
  if (priority) where.priority = priority;

  // Run both queries together: the page of tasks + the total count
  const [tasks, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: [{ [sortBy]: order }, { id: 'desc' }], // id = tie-breaker for stable order
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  const meta = { total, page, limit, totalPages: Math.ceil(total / limit) };
  const message = tasks.length ? 'Tasks fetched successfully' : 'No tasks found';

  return sendSuccess(res, tasks, message, 200, meta);
};

// GET /api/tasks/:id  (Admin, or the assigned member)
const getTask = async (req, res) => {
  const task = await findTaskWithAccess(req.validated.params.id, req.user);
  return sendSuccess(res, task, 'Task fetched successfully');
};

// PUT/PATCH /api/tasks/:id  (Admin)
const updateTask = async (req, res) => {
  const { id } = req.validated.params;
  const data = { ...req.validated.body };

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Task not found');
  }

  if (data.assignedTo !== undefined) {
    await ensureAssignableUser(data.assignedTo);
  }

  if (data.dueDate !== undefined) {
    // Only block a past date if the admin is CHANGING it
    // (so an old task can still be edited without touching its date)
    const isChanged = data.dueDate !== toDateString(existing.dueDate);
    if (isChanged && data.dueDate < todayString()) {
      throw new AppError(400, 'Due date cannot be in the past');
    }
    data.dueDate = toDbDate(data.dueDate);
  }

  const task = await prisma.task.update({ where: { id }, data, include: taskInclude });
  return sendSuccess(res, task, 'Task updated successfully');
};

// DELETE /api/tasks/:id  (Admin)
const deleteTask = async (req, res) => {
  const { id } = req.validated.params;

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Task not found');
  }

  await prisma.task.delete({ where: { id } });
  return sendSuccess(res, null, 'Task deleted successfully');
};

// PATCH /api/tasks/:id/status  (Admin, or the assigned member)
const updateTaskStatus = async (req, res) => {
  const { id } = req.validated.params;
  const { status } = req.validated.body;

  await findTaskWithAccess(id, req.user); // 404 / 403 checks

  const task = await prisma.task.update({
    where: { id },
    data: { status }, // ONLY status can change here - nothing else
    include: taskInclude,
  });

  return sendSuccess(res, task, 'Task status updated successfully');
};

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask, updateTaskStatus };