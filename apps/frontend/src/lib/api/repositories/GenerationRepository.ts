import type { HttpClient } from '../HttpClient';
import type { GenerationRequest, GenerationResponse } from '../../../domain/GenerationDtos';
import type { GenerationItem } from '../../../domain/HistoryDtos';

interface GenerateApiResponse extends GenerationResponse {
  readonly item: GenerationItem;
}

export class GenerationRepository {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  public generate(request: GenerationRequest): Promise<GenerateApiResponse> {
    return this.http.post<GenerationRequest, GenerateApiResponse>('/api/v1/generate', request);
  }
}
