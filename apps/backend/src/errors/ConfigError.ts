import { AppError } from './AppError';

export class ConfigError extends AppError {
  constructor(message: string) {
    super('CONFIG_ERROR', message, 500);
    this.name = 'ConfigError';
  }
}
