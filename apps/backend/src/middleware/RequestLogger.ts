import type { NextFunction, Request, Response } from 'express';
import { Logger } from '../utils/Logger';

export class RequestLogger {
  public static middleware() {
    return (req: Request, res: Response, next: NextFunction): void => {
      const start = process.hrtime.bigint();
      res.on('finish', () => {
        const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
        Logger.child({ correlationId: req.correlationId }).info(
          {
            method: req.method,
            path: req.originalUrl,
            statusCode: res.statusCode,
            durationMs: Number(durationMs.toFixed(2)),
          },
          'request',
        );
      });
      next();
    };
  }
}
