import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

// Validates that required fields exist in req.body
export function validateBody(...fields: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    for (const field of fields) {
      if (!req.body[field] && req.body[field] !== 0) {
        return next(new AppError(`Missing required field: ${field}`, 400));
      }
    }
    next();
  };
}

// Validates sessionId exists
export function requireSession(req: Request, _res: Response, next: NextFunction) {
  if (!req.body.sessionId && !req.params.id) {
    return next(new AppError('sessionId is required', 400));
  }
  next();
}
