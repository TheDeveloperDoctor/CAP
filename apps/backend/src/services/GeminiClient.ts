import { request } from 'undici';
import { UpstreamError } from '../errors/UpstreamError';
import { TimeoutError } from '../errors/TimeoutError';

export interface GeminiConfig {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly timeoutMs: number;
  readonly maxTokens: number;
}

interface GeminiPart {
  readonly text?: string;
}
interface GeminiCandidate {
  readonly content?: { readonly parts?: readonly GeminiPart[] };
}
interface GeminiResponse {
  readonly candidates?: readonly GeminiCandidate[];
}

export class GeminiClient {
  private readonly config: GeminiConfig;

  constructor(config: GeminiConfig) {
    this.config = config;
  }

  public async complete(prompt: string, correlationId: string): Promise<string> {
    const url = `${this.config.baseUrl}/v1beta/models/${encodeURIComponent(this.config.model)}:generateContent?key=${encodeURIComponent(this.config.apiKey)}`;
    const body = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: this.config.maxTokens,
        temperature: 0.7,
      },
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
    try {
      const { statusCode, body: responseBody } = await request(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-correlation-id': correlationId },
        body,
        signal: controller.signal,
      });
      const text = await responseBody.text();
      this.assertOk(statusCode, text);
      return this.extract(text);
    } catch (err) {
      throw this.wrapError(err);
    } finally {
      clearTimeout(timer);
    }
  }

  private assertOk(statusCode: number, text: string): void {
    if (statusCode >= 200 && statusCode < 300) return;
    throw new UpstreamError(`Gemini returned ${statusCode}`, {
      statusCode,
      body: this.truncate(text, 500),
    });
  }

  private extract(text: string): string {
    const parsed = this.safeParse(text);
    const content = parsed?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .filter((s) => s.length > 0)
      .join('\n')
      .trim();
    if (!content || content.length === 0) {
      throw new UpstreamError('Gemini returned empty content', { body: this.truncate(text, 500) });
    }
    return content;
  }

  private safeParse(text: string): GeminiResponse | undefined {
    try {
      return JSON.parse(text) as GeminiResponse;
    } catch {
      throw new UpstreamError('Gemini returned non-JSON body', { body: this.truncate(text, 500) });
    }
  }

  private wrapError(err: unknown): Error {
    if (err instanceof UpstreamError || err instanceof TimeoutError) return err;
    if (this.isAbort(err)) return new TimeoutError('Gemini call timed out');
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
