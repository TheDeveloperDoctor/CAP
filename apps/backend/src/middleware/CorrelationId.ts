import type { NextFunction, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';

declare module 'express-serve-static-core' {
  interface Request {
    correlationId?: string;
  }
}

const HEADER = 'x-correlation-id';

export class CorrelationId {
  public static middleware() {
    return (req: Request, res: Response, next: NextFunction): void => {
      const incoming = req.header(HEADER);
      const id = incoming && incoming.length <= 128 ? incoming : uuid();
      req.correlationId = id;
      res.setHeader(HEADER, id);
      next();
    };
  }
}
