import mongoose from 'mongoose';
import { env } from './env.config';
import logger from './logger.config';

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error({ err: error }, 'Error connecting to MongoDB');
    process.exit(1);
  }
};
