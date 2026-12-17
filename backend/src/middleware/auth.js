const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

// 1) Checks that the user is logged in (valid JWT)
const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication required. Please log in.'));
  }

  const token = header.split(' ')[1];

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new AppError(401, 'Invalid or expired token. Please log in again.'));
  }

  // Load the user fresh from the DB (so a deleted user can't keep using an old token)
  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) {
    return next(new AppError(401, 'User no longer exists.'));
  }

  req.user = user;
  next();
};

// 2) Checks that the logged-in user has one of the allowed roles
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new AppError(403, 'You do not have permission to perform this action.'));
  }
  next();
};

module.exports = { authenticate, requireRole };