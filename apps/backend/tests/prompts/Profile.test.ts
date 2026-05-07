import { describe, expect, it } from 'vitest';
import { Profile } from '../../src/prompts/Profile';

describe('Profile', () => {
  it('contains key identifiers', () => {
    expect(Profile.TEXT).toContain('Haris Ahmed');
    expect(Profile.TEXT).toContain('FastAPI');
    expect(Profile.TEXT).toContain('Hard Talk');
    expect(Profile.TEXT).toContain('Stripe');
  });
});
