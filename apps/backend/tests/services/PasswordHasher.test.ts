import { describe, expect, it } from 'vitest';
import { PasswordHasher } from '../../src/services/PasswordHasher';

describe('PasswordHasher', () => {
  const hasher = new PasswordHasher({ memoryCost: 8192, timeCost: 2, parallelism: 1 });

  it('hashes and verifies a password', async () => {
    const hash = await hasher.hash('correct horse battery staple');
    expect(hash).toMatch(/^\$argon2/);
    expect(await hasher.verify(hash, 'correct horse battery staple')).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const hash = await hasher.hash('s3cret!');
    expect(await hasher.verify(hash, 'wrong')).toBe(false);
  });

  it('returns false for malformed hashes instead of throwing', async () => {
    expect(await hasher.verify('not-a-hash', 'whatever')).toBe(false);
  });
});
