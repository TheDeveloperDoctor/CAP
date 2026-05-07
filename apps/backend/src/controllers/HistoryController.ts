import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { HistoryService } from '../services/HistoryService';
import { GENERATION_STATUSES } from '../domain/GenerationStatus';
import { GENERATION_MODES } from '../domain/GenerationMode';
import type { GenerationListFilters, GenerationUpdate } from '../domain/Generation';
import { ValidationError } from '../errors/ValidationError';
import { UnauthorizedError } from '../errors/UnauthorizedError';

const listQuerySchema = z.object({
  status: z.enum(GENERATION_STATUSES).optional(),
  mode: z.enum(GENERATION_MODES).optional(),
  tag: z.string().min(1).max(64).optional(),
  overdueOnly: z
    .union([z.literal('true'), z.literal('false')])
    .transform((v) => v === 'true')
    .optional(),
  limit: z.coerce.number().int().positive().max(200).optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});

const updateSchema = z.object({
  status: z.enum(GENERATION_STATUSES).optional(),
  tags: z.array(z.string().min(1).max(48)).max(20).optional(),
  notes: z.string().max(4000).optional(),
  nextFollowupAt: z
    .union([z.string().datetime(), z.null()])
    .optional()
    .transform((v) => (typeof v === 'string' ? new Date(v) : v)),
});

type ListQuery = z.infer<typeof listQuerySchema>;
type UpdatePayload = z.infer<typeof updateSchema>;

export class HistoryController {
  private readonly history: HistoryService;

  constructor(history: HistoryService) {
    this.history = history;
  }

  public list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = HistoryController.requireUserId(req);
      const parsed = listQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        throw new ValidationError('Invalid query', { issues: parsed.error.flatten() });
      }
      const records = await this.history.list(userId, HistoryController.toFilters(parsed.data));
      res.status(200).json({ items: records });
    } catch (err) {
      next(err);
    }
  };

  public get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = HistoryController.requireUserId(req);
      const id = req.params.id ?? '';
      const record = await this.history.get(userId, id);
      res.status(200).json({ item: record });
    } catch (err) {
      next(err);
    }
  };

  public patch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = HistoryController.requireUserId(req);
      const id = req.params.id ?? '';
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid update payload', { issues: parsed.error.flatten() });
      }
      const updated = await this.history.update(userId, id, HistoryController.toUpdate(parsed.data));
      res.status(200).json({ item: updated });
    } catch (err) {
      next(err);
    }
  };

  public remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = HistoryController.requireUserId(req);
      const id = req.params.id ?? '';
      await this.history.delete(userId, id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  private static requireUserId(req: Request): string {
    if (!req.auth) throw new UnauthorizedError();
    return req.auth.userId;
  }

  private static toFilters(q: ListQuery): GenerationListFilters {
    const f: { -readonly [K in keyof GenerationListFilters]: GenerationListFilters[K] } = {};
    if (q.status !== undefined) f.status = q.status;
    if (q.mode !== undefined) f.mode = q.mode;
    if (q.tag !== undefined) f.tag = q.tag;
    if (q.overdueOnly !== undefined) f.overdueOnly = q.overdueOnly;
    if (q.limit !== undefined) f.limit = q.limit;
    if (q.offset !== undefined) f.offset = q.offset;
    return f;
  }

  private static toUpdate(p: UpdatePayload): GenerationUpdate {
    const u: { -readonly [K in keyof GenerationUpdate]: GenerationUpdate[K] } = {};
    if (p.status !== undefined) u.status = p.status;
    if (p.tags !== undefined) u.tags = p.tags;
    if (p.notes !== undefined) u.notes = p.notes;
    if (p.nextFollowupAt !== undefined) u.nextFollowupAt = p.nextFollowupAt;
    return u;
  }
}
