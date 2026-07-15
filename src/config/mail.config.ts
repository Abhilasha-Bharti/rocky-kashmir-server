import nodemailer from 'nodemailer';
import { env } from './env.config';
import logger from './logger.config';

export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT, 10),
  secure: env.SMTP_PORT === '465', // true for 465, false for other ports
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export const verifyMailConnection = async (): Promise<void> => {
  try {
    await transporter.verify();
    logger.info('Mail server connected successfully.');
  } catch (error) {
    logger.error({ err: error }, 'Error connecting to Mail server');
  }
};
