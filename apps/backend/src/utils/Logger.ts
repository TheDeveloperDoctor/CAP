import pino, { type Logger as PinoLogger } from 'pino';

export class Logger {
  private static instance: PinoLogger | undefined;

  public static initialize(level: string, env: string): void {
    Logger.instance = pino({
      level,
      base: { service: 'cap-backend', env },
      timestamp: pino.stdTimeFunctions.isoTime,
      redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie', '*.apiKey', '*.password'],
        censor: '[REDACTED]',
      },
    });
  }

  public static get(): PinoLogger {
    if (!Logger.instance) {
      Logger.initialize('info', 'development');
    }
    return Logger.instance!;
  }

  public static child(bindings: Record<string, unknown>): PinoLogger {
    return Logger.get().child(bindings);
  }
}
