import { describe, expect, it } from 'vitest';
import { Validator } from '../../src/services/Validator';
import { ValidationError } from '../../src/errors/ValidationError';

describe('Validator', () => {
  const validator = new Validator();

  it('accepts a valid proposal payload', () => {
    const result = validator.parse({
      mode: 'proposal',
      inputs: {
        jobDescription: 'Need to migrate our prototype RAG to production with eval loops.',
        platform: 'upwork',
        tone: 'senior-direct',
      },
    });
    expect(result.mode).toBe('proposal');
  });

  it('accepts a valid cold-dm payload', () => {
    const result = validator.parse({
      mode: 'cold-dm',
      inputs: {
        target: 'Founder of an AI scheduling startup, Series A',
        platform: 'linkedin',
        goal: 'start-conversation',
      },
    });
    expect(result.mode).toBe('cold-dm');
  });

  it('accepts a valid follow-up payload', () => {
    const result = validator.parse({
      mode: 'follow-up',
      inputs: {
        originalMessage: 'Initial proposal sent re: their broken Stripe webhook flow.',
        daysSince: 5,
        prospectContext: 'Prospect is shipping a B2B SaaS with usage-metered billing.',
      },
    });
    expect(result.mode).toBe('follow-up');
  });

  it('accepts a valid audit-pitch payload', () => {
    const result = validator.parse({
      mode: 'audit-pitch',
      inputs: {
        stack: 'FastAPI + naive RAG + pgvector, no eval harness',
        statedProblem: 'Hallucinations in production answers',
        priceBand: '300-500',
      },
    });
    expect(result.mode).toBe('audit-pitch');
  });

  it('rejects unknown mode', () => {
    expect(() => validator.parse({ mode: 'unknown', inputs: {} })).toThrow(ValidationError);
  });

  it('rejects missing required fields', () => {
    expect(() =>
      validator.parse({ mode: 'proposal', inputs: { platform: 'upwork', tone: 'concise' } }),
    ).toThrow(ValidationError);
  });

  it('rejects oversized job description', () => {
    expect(() =>
      validator.parse({
        mode: 'proposal',
        inputs: {
          jobDescription: 'x'.repeat(8001),
          platform: 'upwork',
          tone: 'senior-direct',
        },
      }),
    ).toThrow(ValidationError);
  });

  it('rejects invalid envelope shape', () => {
    expect(() => validator.parse('not-an-object')).toThrow(ValidationError);
  });
});
