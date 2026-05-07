import { eq } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';
import type { Db } from '../db/Database';
import { users, type UserRow } from '../db/schema/users';
import type { User, UserWithCredentials } from '../domain/User';

export class UserRepository {
  private readonly db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  public async findByEmail(email: string): Promise<UserWithCredentials | null> {
    const rows = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    const row = rows[0];
    return row ? UserRepository.toCredentials(row) : null;
  }

  public async findById(id: string): Promise<User | null> {
    const rows = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    const row = rows[0];
    return row ? UserRepository.toUser(row) : null;
  }

  public async upsertByEmail(email: string, passwordHash: string): Promise<User> {
    const existing = await this.findByEmail(email);
    const now = new Date();
    if (existing) {
      await this.db
        .update(users)
        .set({ passwordHash, updatedAt: now })
        .where(eq(users.id, existing.id));
      return { ...existing, updatedAt: now };
    }
    const id = uuid();
    await this.db.insert(users).values({
      id,
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    });
    return { id, email, createdAt: now, updatedAt: now };
  }

  private static toCredentials(row: UserRow): UserWithCredentials {
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.passwordHash,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private static toUser(row: UserRow): User {
    return {
      id: row.id,
      email: row.email,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
