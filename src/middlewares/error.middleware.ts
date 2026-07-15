import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger.config';
import { env } from '../config/env.config';

interface AppError extends Error {
  statusCode?: number;
  code?: string;
  errors?: unknown[];
}

export const errorMiddleware = (err: AppError, req: Request, res: Response, _next: NextFunction): void => {
  logger.error({ err, reqId: req.id }, 'Unhandled Error Caught');

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || (env.NODE_ENV === 'development' ? err.stack : undefined),
    code: err.code || 'INTERNAL_SERVER_ERROR',
  });
};
