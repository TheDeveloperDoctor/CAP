import type { Request, Response } from 'express';

export class HealthController {
  public health(_req: Request, res: Response): void {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  }
}
