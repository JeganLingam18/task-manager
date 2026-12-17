const { z } = require('zod');

const loginSchema = z.object({
  email: z
    .string({ message: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  password: z
    .string({ message: 'Password is required' })
    .min(1, 'Password is required'),
});

module.exports = { loginSchema };