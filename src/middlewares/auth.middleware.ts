import { Request, Response, NextFunction } from 'express';
import { AuthenticationError } from '../core/errors/custom.error';
import { verifyAccessToken } from '../utils/token.util';
import { APP_CONSTANTS } from '../shared/constants';

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    let token: string | undefined;

    // 1. Check HTTP-Only Cookie
    if (req.cookies && req.cookies[APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME]) {
      token = req.cookies[APP_CONSTANTS.AUTH.TOKEN_COOKIE_NAME];
    }
    // 2. Check Bearer Token
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new AuthenticationError('Authentication token is missing');
    }

    // Verify JWT
    const decoded = verifyAccessToken(token);

    // Attach authenticated user
    req.user = decoded;
    req.permissions = decoded.permissions || [];

    next();
  } catch {
    return next(new AuthenticationError('Invalid or expired authentication token'));
  }
};
