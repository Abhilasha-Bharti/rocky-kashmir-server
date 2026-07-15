import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.config';

export const getHealthStatus = (req: Request, res: Response): void => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED';

  res.status(200).json({
    success: true,
    message: 'Server is healthy.',
    data: {
      status: 'UP',
      environment: env.NODE_ENV,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: dbStatus,
      version: 'v1',
    },
  });
};
