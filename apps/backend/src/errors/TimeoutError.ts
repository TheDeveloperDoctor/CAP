import { AppError } from './AppError';

export class TimeoutError extends AppError {
  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super('TIMEOUT', message, 504, details);
    this.name = 'TimeoutError';
  }
}
