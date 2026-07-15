import { Request, Response, NextFunction } from 'express';

export const requestContext = (req: Request, res: Response, next: NextFunction): void => {
  // Ensure req.id is set (fallback in case request-id middleware failed or wasn't run)
  const reqId = req.id ? String(req.id) : 'unknown';

  req.context = {
    reqId,
    user: req.user, // Will be populated by auth.middleware if authenticated
  };

  next();
};
