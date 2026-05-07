import type { Server as HttpServer } from 'http';
import type { Application } from 'express';
import { Logger } from '../utils/Logger';

export class Server {
  private readonly app: Application;
  private readonly port: number;
  private httpServer: HttpServer | undefined;

  constructor(app: Application, port: number) {
    this.app = app;
    this.port = port;
  }

  public start(): Promise<void> {
    return new Promise((resolve) => {
      this.httpServer = this.app.listen(this.port, () => {
        Logger.get().info({ port: this.port }, 'server_listening');
        resolve();
      });
    });
  }

  public stop(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.httpServer) {
        resolve();
        return;
      }
      this.httpServer.close((err) => (err ? reject(err) : resolve()));
    });
  }
}
