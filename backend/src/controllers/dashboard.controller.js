const prisma = require('../config/prisma');
const { sendSuccess } = require('../utils/response');

// GET /api/dashboard/stats
// Admin sees stats for ALL tasks, a member sees stats for THEIR tasks only
const getStats = async (req, res) => {
  const where = req.user.role === 'ADMIN' ? {} : { assignedTo: req.user.id };

  // Counted in the database - not in the frontend (as required)
  const [total, pending, inProgress, completed, highPriority] = await prisma.$transaction([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'PENDING' } }),
    prisma.task.count({ where: { ...where, status: 'IN_PROGRESS' } }),
    prisma.task.count({ where: { ...where, status: 'COMPLETED' } }),
    prisma.task.count({ where: { ...where, priority: 'HIGH' } }),
  ]);

  return sendSuccess(
    res,
    { total, pending, inProgress, completed, highPriority },
    'Dashboard stats fetched successfully'
  );
};

module.exports = { getStats };