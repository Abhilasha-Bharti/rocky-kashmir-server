import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny } from 'zod';
import { ValidationError } from '../core/errors/custom.error';

export interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
  headers?: ZodTypeAny;
  cookies?: ZodTypeAny;
}

export const validate = (schemas: ValidationSchemas) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (schemas.body) {
        req.body = await schemas.body.parseAsync(req.body);
      }
      if (schemas.query) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parsed = (await schemas.query.parseAsync(req.query)) as any;
        Object.defineProperty(req, 'query', { value: parsed, writable: true, configurable: true, enumerable: true });
      }
      if (schemas.params) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parsed = (await schemas.params.parseAsync(req.params)) as any;
        Object.defineProperty(req, 'params', { value: parsed, writable: true, configurable: true, enumerable: true });
      }
      if (schemas.headers) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        req.headers = (await schemas.headers.parseAsync(req.headers)) as any;
      }
      if (schemas.cookies) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        req.cookies = (await schemas.cookies.parseAsync(req.cookies)) as any;
      }
      next();
    } catch (error: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const errObj = error as any;
      if (errObj && (errObj.name === 'ZodError' || errObj.issues || errObj.errors)) {
        const errorsArray = errObj.errors || errObj.issues || [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const formattedErrors = errorsArray.map((err: any) => ({
          field: err.path ? err.path.join('.') : '',
          message: err.message,
        }));
        return next(new ValidationError('Validation failed', formattedErrors));
      }
      next(error);
    }
  };
};
