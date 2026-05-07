import { and, desc, eq, isNull, lte, like, type SQL } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';
import type { Db } from '../db/Database';
import { generations } from '../db/schema/generations';
import type {
  GenerationListFilters,
  GenerationRecord,
  GenerationUpdate,
} from '../domain/Generation';
import type { GenerationMode } from '../domain/GenerationMode';
import type { LlmProvider } from '../domain/LlmProvider';
import { GenerationRowMapper } from './GenerationRowMapper';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export interface CreateGenerationInput {
  readonly userId: string;
  readonly mode: GenerationMode;
  readonly provider: LlmProvider;
  readonly inputs: Readonly<Record<string, unknown>>;
  readonly output: string;
}

export class GenerationRepository {
  private readonly db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  public async create(input: CreateGenerationInput): Promise<GenerationRecord> {
    const id = uuid();
    const now = new Date();
    await this.db.insert(generations).values({
      id,
      userId: input.userId,
      mode: input.mode,
      provider: input.provider,
      inputsJson: JSON.stringify(input.inputs),
      output: input.output,
      tagsJson: '[]',
      notes: '',
      status: 'draft',
      nextFollowupAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
    const found = await this.findById(id, input.userId);
    if (!found) throw new Error('Insert verification failed');
    return found;
  }

  public async findById(id: string, userId: string): Promise<GenerationRecord | null> {
    const rows = await this.db
      .select()
      .from(generations)
      .where(and(eq(generations.id, id), eq(generations.userId, userId), isNull(generations.deletedAt)))
      .limit(1);
    const row = rows[0];
    return row ? GenerationRowMapper.toRecord(row) : null;
  }

  public async list(userId: string, filters: GenerationListFilters): Promise<GenerationRecord[]> {
    const conditions: SQL[] = [eq(generations.userId, userId), isNull(generations.deletedAt)];
    if (filters.status) conditions.push(eq(generations.status, filters.status));
    if (filters.mode) conditions.push(eq(generations.mode, filters.mode));
    if (filters.tag) conditions.push(like(generations.tagsJson, `%"${filters.tag}"%`));
    if (filters.overdueOnly) conditions.push(lte(generations.nextFollowupAt, new Date()));
    const limit = Math.min(filters.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const offset = filters.offset ?? 0;
    const rows = await this.db
      .select()
      .from(generations)
      .where(and(...conditions))
      .orderBy(desc(generations.createdAt))
      .limit(limit)
      .offset(offset);
    return rows.map(GenerationRowMapper.toRecord);
  }

  public async update(
    id: string,
    userId: string,
    patch: GenerationUpdate,
  ): Promise<GenerationRecord | null> {
    const fields = this.buildPatch(patch);
    if (Object.keys(fields).length === 1) return this.findById(id, userId); // only updatedAt
    await this.db
      .update(generations)
      .set(fields)
      .where(and(eq(generations.id, id), eq(generations.userId, userId), isNull(generations.deletedAt)));
    return this.findById(id, userId);
  }

  public async softDelete(id: string, userId: string): Promise<boolean> {
    const now = new Date();
    const result = await this.db
      .update(generations)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(generations.id, id), eq(generations.userId, userId), isNull(generations.deletedAt)));
    return (result as unknown as { changes: number }).changes > 0;
  }

  private buildPatch(patch: GenerationUpdate): Record<string, unknown> {
    const fields: Record<string, unknown> = { updatedAt: new Date() };
    if (patch.status !== undefined) fields.status = patch.status;
    if (patch.tags !== undefined) fields.tagsJson = JSON.stringify(patch.tags);
    if (patch.notes !== undefined) fields.notes = patch.notes;
    if (patch.nextFollowupAt !== undefined) fields.nextFollowupAt = patch.nextFollowupAt;
    return fields;
  }
}
