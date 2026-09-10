import { Request, Response, NextFunction } from 'express';
import { AuthorizationError } from '../core/errors/custom.error';

export const permission = (requiredPermission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AuthorizationError('User not authenticated'));
    }

    // In a real scenario, req.permissions would be populated by fetching role permissions from DB
    const userPermissions = req.permissions || [];

    // System Admins typically bypass permission checks
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    if (!userPermissions.includes(requiredPermission)) {
      return next(new AuthorizationError(`Missing required permission: ${requiredPermission}`));
    }

    next();
  };
};
