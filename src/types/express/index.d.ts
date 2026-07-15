import { RequestContext, AuthenticatedUser } from '../../shared/types/api.type';

declare global {
  namespace Express {
    export interface Request {
      id?: string;
      context?: RequestContext;
      user?: AuthenticatedUser;
      permissions?: string[];
    }
  }
}

export {};
