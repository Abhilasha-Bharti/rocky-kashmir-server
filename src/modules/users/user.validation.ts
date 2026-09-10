import { z } from 'zod';
import { APP_CONSTANTS } from '../../shared/constants';
import { ACCOUNT_STATUS } from '../auth/auth.constants';

const roles = Object.values(APP_CONSTANTS.ROLES) as [string, ...string[]];
const statuses = Object.values(ACCOUNT_STATUS) as [string, ...string[]];

export const createUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  phone: z.string().optional(),
  role: z.enum(roles),
  accountStatus: z.enum(statuses).optional(),
  permissions: z.array(z.string()).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  phone: z.string().optional(),
  role: z.enum(roles).optional(),
  accountStatus: z.enum(statuses).optional(),
  permissions: z.array(z.string()).optional(),
});

export const userIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID'),
});

export type CreateUserBody = z.infer<typeof createUserSchema>;
export type UpdateUserBody = z.infer<typeof updateUserSchema>;

