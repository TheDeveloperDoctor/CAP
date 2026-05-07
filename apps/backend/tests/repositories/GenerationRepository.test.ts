import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import path from 'node:path';
import fs from 'node:fs';
import { Database } from '../../src/db/Database';
import { Migrator } from '../../src/db/Migrator';
import { UserRepository } from '../../src/repositories/UserRepository';
import { GenerationRepository } from '../../src/repositories/GenerationRepository';

const TEST_DB = path.resolve(__dirname, '../../tmp/gen-repo.test.db');
const MIGRATIONS = path.resolve(__dirname, '../../drizzle');

describe('GenerationRepository', () => {
  beforeEach(() => {
    Database.reset();
    fs.rmSync(TEST_DB, { force: true });
    fs.mkdirSync(path.dirname(TEST_DB), { recursive: true });
  });

  afterEach(() => {
    Database.reset();
    fs.rmSync(TEST_DB, { force: true });
  });

  it('creates, lists, filters, updates and soft-deletes', async () => {
    const db = Database.get(TEST_DB).db();
    new Migrator(db, MIGRATIONS).run();
    const userRepo = new UserRepository(db);
    const repo = new GenerationRepository(db);
    const user = await userRepo.upsertByEmail('h@example.com', 'noop-hash');

    const a = await repo.create({
      userId: user.id,
      mode: 'proposal',
      provider: 'deepseek',
      inputs: { jobDescription: 'X', platform: 'upwork', tone: 'senior-direct' },
      output: 'OUTPUT_A',
    });
    await repo.create({
      userId: user.id,
      mode: 'cold-dm',
      provider: 'gemini',
      inputs: { target: 'Y', platform: 'linkedin', goal: 'book-call' },
      output: 'OUTPUT_B',
    });

    const all = await repo.list(user.id, {});
    expect(all).toHaveLength(2);

    const filtered = await repo.list(user.id, { mode: 'proposal' });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]!.output).toBe('OUTPUT_A');

    const updated = await repo.update(a.id, user.id, {
      status: 'sent',
      tags: ['ai-startup', 'rag'],
      notes: 'Sent on LinkedIn',
      nextFollowupAt: new Date(Date.now() - 1000),
    });
    expect(updated?.status).toBe('sent');
    expect(updated?.tags).toEqual(['ai-startup', 'rag']);

    const overdue = await repo.list(user.id, { overdueOnly: true });
    expect(overdue.map((r) => r.id)).toContain(a.id);

    const tagFiltered = await repo.list(user.id, { tag: 'ai-startup' });
    expect(tagFiltered).toHaveLength(1);

    const deleted = await repo.softDelete(a.id, user.id);
    expect(deleted).toBe(true);

    const afterDelete = await repo.list(user.id, {});
    expect(afterDelete).toHaveLength(1);
    expect(await repo.findById(a.id, user.id)).toBeNull();
  });

  it('does not return another user\'s records', async () => {
    const db = Database.get(TEST_DB).db();
    new Migrator(db, MIGRATIONS).run();
    const userRepo = new UserRepository(db);
    const repo = new GenerationRepository(db);
    const userA = await userRepo.upsertByEmail('a@a.com', 'h');
    const userB = await userRepo.upsertByEmail('b@b.com', 'h');
    await repo.create({
      userId: userA.id,
      mode: 'proposal',
      provider: 'deepseek',
      inputs: {},
      output: 'A',
    });
    expect(await repo.list(userB.id, {})).toHaveLength(0);
  });
});
