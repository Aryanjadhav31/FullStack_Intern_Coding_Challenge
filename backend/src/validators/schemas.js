import { z } from 'zod';

// Password pattern: 8-16 chars, 1+ uppercase, 1+ special character
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;

export const signupSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(20, 'Name must be at least 20 characters long')
    .max(60, 'Name cannot exceed 60 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Invalid email address format')
    .max(255, 'Email cannot exceed 255 characters'),
  password: z
    .string({ required_error: 'Password is required' })
    .regex(
      PASSWORD_REGEX,
      'Password must be 8-16 characters with at least one uppercase letter and one special character'
    ),
  address: z
    .string({ required_error: 'Address is required' })
    .trim()
    .min(1, 'Address cannot be empty')
    .max(400, 'Address cannot exceed 400 characters'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Invalid email address format'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const updatePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required' })
    .min(1, 'Current password is required'),
  newPassword: z
    .string({ required_error: 'New password is required' })
    .regex(
      PASSWORD_REGEX,
      'Password must be 8-16 characters with at least one uppercase letter and one special character'
    ),
});

export const adminCreateUserSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(20, 'Name must be at least 20 characters long')
    .max(60, 'Name cannot exceed 60 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Invalid email address format')
    .max(255, 'Email cannot exceed 255 characters'),
  password: z
    .string({ required_error: 'Password is required' })
    .regex(
      PASSWORD_REGEX,
      'Password must be 8-16 characters with at least one uppercase letter and one special character'
    ),
  address: z
    .string({ required_error: 'Address is required' })
    .trim()
    .min(1, 'Address cannot be empty')
    .max(400, 'Address cannot exceed 400 characters'),
  role: z.enum(['ADMIN', 'NORMAL_USER', 'STORE_OWNER'], {
    required_error: 'Role is required',
    invalid_type_error: 'Role must be ADMIN, NORMAL_USER, or STORE_OWNER',
  }),
});

export const createStoreSchema = z.object({
  name: z
    .string({ required_error: 'Store name is required' })
    .trim()
    .min(1, 'Store name cannot be empty')
    .max(60, 'Store name cannot exceed 60 characters'),
  email: z
    .string({ required_error: 'Store email is required' })
    .trim()
    .email('Invalid email address format')
    .max(255, 'Store email cannot exceed 255 characters'),
  address: z
    .string({ required_error: 'Store address is required' })
    .trim()
    .min(1, 'Store address cannot be empty')
    .max(400, 'Store address cannot exceed 400 characters'),
  ownerId: z.string().uuid('Invalid owner ID format').optional().nullable(),
});

export const submitRatingSchema = z.object({
  rating: z
    .number({ required_error: 'Rating is required' })
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
});

/**
 * Middleware wrapper for Zod validation
 */
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const formattedErrors = {};
    result.error.errors.forEach((err) => {
      const field = err.path.join('.') || 'general';
      formattedErrors[field] = err.message;
    });
    return res.status(400).json({
      error: 'Validation Error',
      errors: formattedErrors,
    });
  }
  req.body = result.data;
  next();
};
