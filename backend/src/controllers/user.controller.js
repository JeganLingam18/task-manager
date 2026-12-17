const prisma = require('../config/prisma');
const { sendSuccess } = require('../utils/response');

// GET /api/users  (Admin) - team members for the "Assign to" dropdown
const listUsers = async (req, res) => {
  const users = await prisma.user.findMany({
    where: { role: 'MEMBER' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { tasks: true } }, // how many tasks each member has
    },
    orderBy: { name: 'asc' },
  });

  return sendSuccess(res, users, 'Team members fetched successfully');
};

module.exports = { listUsers };