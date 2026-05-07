import { ApiError } from '../../errors/ApiError';
import type { ApiErrorPayload } from '../../domain/GenerationDtos';

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;

  constructor(baseUrl: string, defaultTimeoutMs = 35_000) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.defaultTimeoutMs = defaultTimeoutMs;
  }

  public get<TResponse>(path: string): Promise<TResponse> {
    return this.send<undefined, TResponse>('GET', path, undefined);
  }

  public post<TBody, TResponse>(path: string, body: TBody): Promise<TResponse> {
    return this.send<TBody, TResponse>('POST', path, body);
  }

  public patch<TBody, TResponse>(path: string, body: TBody): Promise<TResponse> {
    return this.send<TBody, TResponse>('PATCH', path, body);
  }

  public delete(path: string): Promise<void> {
    return this.send<undefined, void>('DELETE', path, undefined).then(() => undefined);
  }

  private async send<TBody, TResponse>(
    method: Method,
    path: string,
    body: TBody | undefined,
  ): Promise<TResponse> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), this.defaultTimeoutMs);
    try {
      const init: RequestInit = {
        method,
        credentials: 'include',
        signal: controller.signal,
      };
      if (body !== undefined) {
        init.headers = { 'content-type': 'application/json' };
        init.body = JSON.stringify(body);
      }
      const res = await fetch(`${this.baseUrl}${path}`, init);
      const text = await res.text();
      if (!res.ok) throw this.toApiError(res.status, text);
      if (text.length === 0) return undefined as TResponse;
      return this.parseJson<TResponse>(text);
    } catch (err) {
      throw this.wrap(err);
    } finally {
      window.clearTimeout(timer);
    }
  }

  private parseJson<T>(text: string): T {
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new ApiError('INVALID_RESPONSE', 'Server returned an unparseable response.', 502);
    }
  }

  private toApiError(statusCode: number, text: string): ApiError {
    const payload = this.tryParseError(text);
    if (payload) return new ApiError(payload.error.code, payload.error.message, statusCode);
    return new ApiError('HTTP_ERROR', `Request failed with status ${statusCode}`, statusCode);
  }

  private tryParseError(text: string): ApiErrorPayload | undefined {
    try {
      const parsed = JSON.parse(text) as Partial<ApiErrorPayload>;
      if (parsed && parsed.error && typeof parsed.error.message === 'string') {
        return parsed as ApiErrorPayload;
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  private wrap(err: unknown): Error {
    if (err instanceof ApiError) return err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      return new ApiError('TIMEOUT', 'Request timed out. Try again.', 504);
    }
    if (err instanceof Error) return new ApiError('NETWORK_ERROR', err.message, 0);
    return new ApiError('NETWORK_ERROR', 'Network failure', 0);
  }
}
