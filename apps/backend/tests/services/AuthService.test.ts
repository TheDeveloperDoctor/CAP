import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import path from 'node:path';
import fs from 'node:fs';
import { Database } from '../../src/db/Database';
import { Migrator } from '../../src/db/Migrator';
import { UserRepository } from '../../src/repositories/UserRepository';
import { PasswordHasher } from '../../src/services/PasswordHasher';
import { JwtService } from '../../src/services/JwtService';
import { AuthService } from '../../src/services/AuthService';
import { UnauthorizedError } from '../../src/errors/UnauthorizedError';

const TEST_DB = path.resolve(__dirname, '../../tmp/auth-service.test.db');
const MIGRATIONS = path.resolve(__dirname, '../../drizzle');

describe('AuthService', () => {
  beforeEach(() => {
    Database.reset();
    fs.rmSync(TEST_DB, { force: true });
    fs.mkdirSync(path.dirname(TEST_DB), { recursive: true });
  });

  afterEach(() => {
    Database.reset();
    fs.rmSync(TEST_DB, { force: true });
  });

  it('logs in with the seeded credentials and rejects bad ones', async () => {
    const db = Database.get(TEST_DB).db();
    new Migrator(db, MIGRATIONS).run();
    const users = new UserRepository(db);
    const hasher = new PasswordHasher({ memoryCost: 8192, timeCost: 2, parallelism: 1 });
    const jwt = new JwtService('test-secret-1234567890abcdef', 60);
    const service = new AuthService(users, hasher, jwt);

    const hash = await hasher.hash('12345aA@');
    await users.upsertByEmail('harisahmed510.00@gmail.com', hash);

    const result = await service.login('harisahmed510.00@gmail.com', '12345aA@');
    expect(result.user.email).toBe('harisahmed510.00@gmail.com');
    expect(result.token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);

    await expect(service.login('harisahmed510.00@gmail.com', 'wrong')).rejects.toThrow(
      UnauthorizedError,
    );
    await expect(service.login('nope@example.com', 'any')).rejects.toThrow(UnauthorizedError);
  });
});
