const AppError = require('../utils/AppError');

// Any URL that doesn't match a route
const notFound = (req, res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Central error handler - every error in the app ends up here
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Broken JSON in the request body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  // Common Prisma database errors
  if (err.code === 'P2025') { statusCode = 404; message = 'Record not found'; }
  if (err.code === 'P2002') { statusCode = 409; message = 'A record with this value already exists'; }
  if (err.code === 'P2003') { statusCode = 400; message = 'Related record does not exist'; }

  // Don't leak internal details for unexpected errors
  if (statusCode === 500) {
    console.error(err);
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors && { errors: err.errors }),
  });
};

module.exports = { notFound, errorHandler };