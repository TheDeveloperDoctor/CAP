import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';
import { Logger } from '../utils/Logger';

interface ErrorPayload {
  error: { code: string; message: string; details?: Readonly<Record<string, unknown>> };
}

export class ErrorHandler {
  public static notFound() {
    return (_req: Request, res: Response): void => {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
    };
  }

  public static handler() {
    return (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
      const payload = ErrorHandler.toPayload(err);
      Logger.child({ correlationId: req.correlationId }).error(
        { err: ErrorHandler.serialize(err), code: payload.error.code },
        'request_failed',
      );
      const statusCode = err instanceof AppError ? err.statusCode : 500;
      res.status(statusCode).json(payload);
    };
  }

  private static toPayload(err: unknown): ErrorPayload {
    if (err instanceof AppError) {
      return { error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) } };
    }
    return { error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error' } };
  }

  private static serialize(err: unknown): Record<string, unknown> {
    if (err instanceof Error) {
      return { name: err.name, message: err.message, stack: err.stack };
    }
    return { value: String(err) };
  }
}
