import { describe, expect, it } from 'vitest';
import { JwtService } from '../../src/services/JwtService';
import { UnauthorizedError } from '../../src/errors/UnauthorizedError';

describe('JwtService', () => {
  const jwt = new JwtService('test-secret-1234567890abcdef', 60);

  it('signs and verifies a token', () => {
    const token = jwt.sign({ sub: 'user-1', email: 'a@b.c' });
    const claims = jwt.verify(token);
    expect(claims.sub).toBe('user-1');
    expect(claims.email).toBe('a@b.c');
  });

  it('rejects garbage tokens', () => {
    expect(() => jwt.verify('not.a.token')).toThrow(UnauthorizedError);
  });

  it('rejects tokens signed with the wrong secret', () => {
    const other = new JwtService('different-secret-abcdef1234567890', 60);
    const token = other.sign({ sub: 'user-1', email: 'a@b.c' });
    expect(() => jwt.verify(token)).toThrow(UnauthorizedError);
  });
});
