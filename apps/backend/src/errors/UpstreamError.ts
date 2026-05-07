import { AppError } from './AppError';

export class UpstreamError extends AppError {
  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super('UPSTREAM_ERROR', message, 502, details);
    this.name = 'UpstreamError';
  }
}
