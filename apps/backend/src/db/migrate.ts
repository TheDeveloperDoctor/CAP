import { Environment } from '../config/Environment';
import { Logger } from '../utils/Logger';
import { Database } from './Database';
import { Migrator } from './Migrator';

function main(): void {
  const env = Environment.load();
  Logger.initialize(env.LOG_LEVEL, env.NODE_ENV);
  const db = Database.get(env.DATABASE_PATH);
  new Migrator(db.db()).run();
  db.close();
}

main();
