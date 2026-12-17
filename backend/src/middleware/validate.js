const AppError = require('../utils/AppError');

// Usage: validate(schema) for the body, validate(schema, 'query') for the URL query
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new AppError(400, 'Validation failed', errors));
  }

  // Store the cleaned data so controllers use only validated values
  req.validated = { ...(req.validated || {}), [source]: result.data };
  next();
};

module.exports = validate;