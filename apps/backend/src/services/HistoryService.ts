import { NotFoundError } from '../errors/NotFoundError';
import type {
  GenerationListFilters,
  GenerationRecord,
  GenerationUpdate,
} from '../domain/Generation';
import type { GenerationRepository } from '../repositories/GenerationRepository';

export class HistoryService {
  private readonly repo: GenerationRepository;

  constructor(repo: GenerationRepository) {
    this.repo = repo;
  }

  public list(userId: string, filters: GenerationListFilters): Promise<GenerationRecord[]> {
    return this.repo.list(userId, filters);
  }

  public async get(userId: string, id: string): Promise<GenerationRecord> {
    const record = await this.repo.findById(id, userId);
    if (!record) throw new NotFoundError(`Generation "${id}" not found`);
    return record;
  }

  public async update(
    userId: string,
    id: string,
    patch: GenerationUpdate,
  ): Promise<GenerationRecord> {
    const updated = await this.repo.update(id, userId, patch);
    if (!updated) throw new NotFoundError(`Generation "${id}" not found`);
    return updated;
  }

  public async delete(userId: string, id: string): Promise<void> {
    const ok = await this.repo.softDelete(id, userId);
    if (!ok) throw new NotFoundError(`Generation "${id}" not found`);
  }
}
