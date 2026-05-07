import { request } from 'undici';
import { UpstreamError } from '../errors/UpstreamError';
import { TimeoutError } from '../errors/TimeoutError';

export interface DeepSeekConfig {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly timeoutMs: number;
  readonly maxTokens: number;
}

interface DeepSeekChoice {
  readonly message?: { readonly content?: string };
}

interface DeepSeekResponse {
  readonly choices?: readonly DeepSeekChoice[];
}

export class DeepSeekClient {
  private readonly config: DeepSeekConfig;

  constructor(config: DeepSeekConfig) {
    this.config = config;
  }

  public async complete(prompt: string, correlationId: string): Promise<string> {
    const url = `${this.config.baseUrl}/v1/chat/completions`;
    const body = JSON.stringify({
      model: this.config.model,
      max_tokens: this.config.maxTokens,
      temperature: 0.7,
      stream: false,
      messages: [{ role: 'user', content: prompt }],
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
    try {
      const { statusCode, body: responseBody } = await request(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${this.config.apiKey}`,
          'x-correlation-id': correlationId,
        },
        body,
        signal: controller.signal,
      });
      const text = await responseBody.text();
      this.assertOk(statusCode, text);
      return this.extractContent(text);
    } catch (err) {
      throw this.wrapError(err);
    } finally {
      clearTimeout(timer);
    }
  }

  private assertOk(statusCode: number, text: string): void {
    if (statusCode >= 200 && statusCode < 300) return;
    throw new UpstreamError(`DeepSeek returned ${statusCode}`, {
      statusCode,
      body: this.truncate(text, 500),
    });
  }

  private extractContent(text: string): string {
    const parsed = this.safeParse(text);
    const content = parsed?.choices?.[0]?.message?.content;
    if (!content || content.trim().length === 0) {
      throw new UpstreamError('DeepSeek returned empty content', { body: this.truncate(text, 500) });
    }
    return content.trim();
  }

  private safeParse(text: string): DeepSeekResponse | undefined {
    try {
      return JSON.parse(text) as DeepSeekResponse;
    } catch {
      throw new UpstreamError('DeepSeek returned non-JSON body', { body: this.truncate(text, 500) });
    }
  }

  private wrapError(err: unknown): Error {
    if (err instanceof UpstreamError || err instanceof TimeoutError) return err;
    if (this.isAbort(err)) return new TimeoutError('DeepSeek call timed out');
    const message = err instanceof Error ? err.message : 'Unknown upstream failure';
    return new UpstreamError(message);
  }

  private isAbort(err: unknown): boolean {
    return err instanceof Error && (err.name === 'AbortError' || err.message.includes('aborted'));
  }

  private truncate(text: string, max: number): string {
    return text.length <= max ? text : `${text.slice(0, max)}…`;
  }
}
