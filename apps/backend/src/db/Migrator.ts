import path from 'node:path';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import type { Db } from './Database';
import { Logger } from '../utils/Logger';

export class Migrator {
  private readonly db: Db;
  private readonly migrationsFolder: string;

  constructor(db: Db, migrationsFolder?: string) {
    this.db = db;
    const fromEnv = process.env.MIGRATIONS_DIR;
    this.migrationsFolder = migrationsFolder ?? fromEnv ?? path.resolve(process.cwd(), 'drizzle');
  }

  public run(): void {
    Logger.get().info({ folder: this.migrationsFolder }, 'migrations_running');
    migrate(this.db, { migrationsFolder: this.migrationsFolder });
    Logger.get().info('migrations_complete');
  }
}
