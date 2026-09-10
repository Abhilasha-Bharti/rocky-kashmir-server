import { Request, Response, NextFunction } from 'express';

// We'll write a simple recursive sanitizer that protects against basic NoSQL injection
// keys containing $ or . are common in MongoDB injection attacks

const sanitizeValue = (value: unknown): unknown => {
  if (value instanceof Array) {
    return value.map(sanitizeValue);
  }
  if (value instanceof Object && value !== null) {
    const sanitizedObj: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      // Strip out keys that start with $ to prevent query selector injection
      const sanitizedKey = key.replace(/^\$/, '');
      sanitizedObj[sanitizedKey] = sanitizeValue(val);
    }
    return sanitizedObj;
  }
  return value;
};

export const sanitize = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body) {
    Object.defineProperty(req, 'body', { value: sanitizeValue(req.body), writable: true, configurable: true, enumerable: true });
  }
  if (req.query) {
    Object.defineProperty(req, 'query', { value: sanitizeValue(req.query), writable: true, configurable: true, enumerable: true });
  }
  if (req.params) {
    Object.defineProperty(req, 'params', { value: sanitizeValue(req.params), writable: true, configurable: true, enumerable: true });
  }
  next();
};
