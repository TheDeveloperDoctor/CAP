import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/UnauthorizedError';
import type { GenerationService } from '../services/GenerationService';
import type { Validator } from '../services/Validator';

export class GenerationController {
  private readonly validator: Validator;
  private readonly service: GenerationService;

  constructor(validator: Validator, service: GenerationService) {
    this.validator = validator;
    this.service = service;
  }

  public generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) throw new UnauthorizedError();
      const { mode, inputs } = this.validator.parse(req.body);
      const correlationId = req.correlationId ?? '';
      const result = await this.service.generate(req.auth.userId, mode, inputs, correlationId);
      res.status(200).json({ output: result.output, item: result.record });
    } catch (err) {
      next(err);
    }
  };
}
