import type { HttpClient } from '../HttpClient';
import type {
  GenerationItem,
  ItemResponse,
  ListFilters,
  ListResponse,
  UpdatePayload,
} from '../../../domain/HistoryDtos';

export class HistoryRepository {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  public async list(filters: ListFilters = {}): Promise<GenerationItem[]> {
    const query = HistoryRepository.toQuery(filters);
    const path = query ? `/api/v1/generations?${query}` : '/api/v1/generations';
    const res = await this.http.get<ListResponse>(path);
    return res.items;
  }

  public async get(id: string): Promise<GenerationItem> {
    const res = await this.http.get<ItemResponse>(`/api/v1/generations/${encodeURIComponent(id)}`);
    return res.item;
  }

  public async update(id: string, patch: UpdatePayload): Promise<GenerationItem> {
    const res = await this.http.patch<UpdatePayload, ItemResponse>(
      `/api/v1/generations/${encodeURIComponent(id)}`,
      patch,
    );
    return res.item;
  }

  public delete(id: string): Promise<void> {
    return this.http.delete(`/api/v1/generations/${encodeURIComponent(id)}`);
  }

  private static toQuery(filters: ListFilters): string {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.mode) params.set('mode', filters.mode);
    if (filters.tag) params.set('tag', filters.tag);
    if (filters.overdueOnly) params.set('overdueOnly', 'true');
    return params.toString();
  }
}
