import { Environment } from '../config/Environment';
import { Logger } from '../utils/Logger';
import { Database } from './Database';
import { Migrator } from './Migrator';
import { UserRepository } from '../repositories/UserRepository';
import { PasswordHasher } from '../services/PasswordHasher';

async function main(): Promise<void> {
  const env = Environment.load();
  Logger.initialize(env.LOG_LEVEL, env.NODE_ENV);
  const db = Database.get(env.DATABASE_PATH);
  new Migrator(db.db()).run();

  const repo = new UserRepository(db.db());
  const hasher = new PasswordHasher();
  const passwordHash = await hasher.hash(env.SEED_PASSWORD);
  const user = await repo.upsertByEmail(env.SEED_EMAIL, passwordHash);
  Logger.get().info({ email: user.email, id: user.id }, 'seed_user_ready');
  db.close();
}

main().catch((err) => {
  Logger.get().error({ err }, 'seed_failed');
  process.exit(1);
});
