import { Environment } from './config/Environment';
import { Logger } from './utils/Logger';
import { App } from './server/App';
import { Server } from './server/Server';
import { ShutdownHandler } from './server/ShutdownHandler';
import { Database } from './db/Database';
import { Migrator } from './db/Migrator';

async function main(): Promise<void> {
  const env = Environment.load();
  Logger.initialize(env.LOG_LEVEL, env.NODE_ENV);
  new Migrator(Database.get(env.DATABASE_PATH).db()).run();
  const app = new App(env);
  const server = new Server(app.instance(), env.PORT);
  new ShutdownHandler(server).register();
  await server.start();
}

main().catch((err: unknown) => {
  Logger.get().fatal({ err }, 'bootstrap_failed');
  process.exit(1);
});
