import type { Server } from './Server';
import { Logger } from '../utils/Logger';

export class ShutdownHandler {
  private readonly server: Server;
  private shuttingDown = false;

  constructor(server: Server) {
    this.server = server;
  }

  public register(): void {
    process.on('SIGTERM', () => this.shutdown('SIGTERM'));
    process.on('SIGINT', () => this.shutdown('SIGINT'));
    process.on('uncaughtException', (err) => this.crash('uncaughtException', err));
    process.on('unhandledRejection', (reason) => this.crash('unhandledRejection', reason));
  }

  private async shutdown(signal: string): Promise<void> {
    if (this.shuttingDown) return;
    this.shuttingDown = true;
    Logger.get().info({ signal }, 'shutdown_initiated');
    try {
      await this.server.stop();
      process.exit(0);
    } catch (err) {
      Logger.get().error({ err }, 'shutdown_failed');
      process.exit(1);
    }
  }

  private crash(reason: string, err: unknown): void {
    Logger.get().fatal({ reason, err }, 'fatal_error');
    process.exit(1);
  }
}
