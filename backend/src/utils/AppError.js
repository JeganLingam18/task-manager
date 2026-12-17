// Custom error that carries an HTTP status code, e.g. new AppError(404, 'Task not found')
class AppError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors; // optional list of field-level errors
  }
}

module.exports = AppError;