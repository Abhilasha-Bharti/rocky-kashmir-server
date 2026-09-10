import { z } from 'zod';
import { User } from '../modules/auth/auth.model';
import { APP_CONSTANTS } from '../shared/constants';
import { config } from '../config/app.config';
import { ACCOUNT_STATUS } from '../modules/auth/auth.constants';

const superAdminSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  phone: z.string().min(5, 'Phone number is required'),
  role: z.literal(APP_CONSTANTS.ROLES.SUPER_ADMIN),
});

export const createSuperAdmin = async (): Promise<void> => {
  try {
    // 1. Check if SUPER_ADMIN already exists
    const existingSuperAdmin = await User.findOne({ role: APP_CONSTANTS.ROLES.SUPER_ADMIN });
    
    if (existingSuperAdmin) {
      config.logger.info('SUPER_ADMIN already exists. Skipping seeder.');
      return;
    }

    config.logger.info('No SUPER_ADMIN found. Initiating First-Time Setup...');

    // 2. Fetch credentials from environment
    const adminData = {
      name: process.env.SUPER_ADMIN_NAME,
      email: process.env.SUPER_ADMIN_EMAIL,
      password: process.env.SUPER_ADMIN_PASSWORD,
      phone: process.env.SUPER_ADMIN_PHONE,
      role: process.env.SUPER_ADMIN_ROLE,
    };

    // 3. Validate credentials
    const validatedData = superAdminSchema.parse(adminData);

    // 4. Check for duplicate email
    const existingEmail = await User.findOne({ email: validatedData.email });
    if (existingEmail) {
      config.logger.warn(`User with email ${validatedData.email} already exists but is not a SUPER_ADMIN. Seeding aborted to prevent conflict.`);
      return;
    }

    // 5. Insert SUPER_ADMIN (password will be hashed by Mongoose pre-save hook)
    const superAdmin = new User({
      ...validatedData,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      emailVerified: true,
      permissions: ['*'], // Super admin has all permissions
      createdBy: 'SYSTEM_SEEDER',
    });

    await superAdmin.save();
    
    config.logger.info('SUPER_ADMIN successfully seeded.');
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      config.logger.error({ err: error }, 'SUPER_ADMIN Validation Failed. Check your .env variables.');
    } else {
      config.logger.error({ err: error }, 'Failed to seed SUPER_ADMIN.');
    }
  }
};
