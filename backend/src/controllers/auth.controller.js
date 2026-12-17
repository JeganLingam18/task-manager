const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.validated.body;

  const user = await prisma.user.findUnique({ where: { email } });

  // Same message for "no user" and "wrong password" - so attackers can't
  // find out which emails exist
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  // Never send the password hash back
  const { password: _removed, ...safeUser } = user;

  return sendSuccess(res, { token, user: safeUser }, 'Login successful');
};

// GET /api/auth/me
const me = (req, res) => {
  return sendSuccess(res, req.user, 'Current user');
};

module.exports = { login, me };