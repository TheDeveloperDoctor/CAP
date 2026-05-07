import path from 'node:path';
import fs from 'node:fs';
import Sqlite, { type Database as SqliteDatabase } from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

export type Db = BetterSQLite3Database<typeof schema>;

export class Database {
  private static instance: Database | undefined;
  private readonly raw: SqliteDatabase;
  private readonly dbInstance: Db;

  private constructor(filePath: string) {
    Database.ensureDirectory(filePath);
    this.raw = new Sqlite(filePath);
    this.raw.pragma('journal_mode = WAL');
    this.raw.pragma('foreign_keys = ON');
    this.raw.pragma('busy_timeout = 5000');
    this.dbInstance = drizzle(this.raw, { schema });
  }

  public static get(filePath: string): Database {
    if (!Database.instance) Database.instance = new Database(filePath);
    return Database.instance;
  }

  public static reset(): void {
    if (Database.instance) Database.instance.raw.close();
    Database.instance = undefined;
  }

  public db(): Db {
    return this.dbInstance;
  }

  public client(): SqliteDatabase {
    return this.raw;
  }

  public close(): void {
    this.raw.close();
  }

  private static ensureDirectory(filePath: string): void {
    const dir = path.dirname(path.resolve(filePath));
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}
