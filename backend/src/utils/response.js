// Every successful response has the same shape: { success, message, data, meta? }
const sendSuccess = (res, data, message = 'Success', statusCode = 200, meta) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess };