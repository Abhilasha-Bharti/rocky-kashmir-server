import { env } from './env.config';
import { connectDB } from './db.config';
import logger from './logger.config';
import cloudinary from './cloudinary.config';
import { razorpay } from './razorpay.config';
import { transporter, verifyMailConnection } from './mail.config';

export const config = {
  env,
  logger,
  cloudinary,
  razorpay,
  mail: transporter,
};

import { createSuperAdmin } from '../scripts/createSuperAdmin';

export const initializeCoreSystems = async (): Promise<void> => {
  logger.info('Initializing core systems...');
  await connectDB();
  await createSuperAdmin();
  await verifyMailConnection();
  logger.info('Core systems initialized successfully.');
};
