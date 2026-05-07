import { HttpClient } from './HttpClient';
import { GenerationRepository } from './repositories/GenerationRepository';
import { AuthRepository } from './repositories/AuthRepository';
import { HistoryRepository } from './repositories/HistoryRepository';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';
const http = new HttpClient(baseUrl);

export class ApiContainer {
  public static readonly generation = new GenerationRepository(http);
  public static readonly auth = new AuthRepository(http);
  public static readonly history = new HistoryRepository(http);
}
