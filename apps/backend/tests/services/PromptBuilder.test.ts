import { describe, expect, it } from 'vitest';
import { PromptBuilder } from '../../src/services/PromptBuilder';

describe('PromptBuilder', () => {
  const builder = new PromptBuilder();

  it('embeds the profile and forbidden phrases for proposal mode', () => {
    const prompt = builder.build('proposal', {
      jobDescription: 'Production RAG migration, eval loops needed.',
      platform: 'upwork',
      tone: 'senior-direct',
    });
    expect(prompt).toContain('Haris Ahmed');
    expect(prompt).toContain('Forbidden phrases');
    expect(prompt).toContain('150–220 words');
  });

  it('embeds price band for audit pitch', () => {
    const prompt = builder.build('audit-pitch', {
      stack: 'FastAPI + LangChain',
      statedProblem: 'Latency spikes',
      priceBand: '300-500',
    });
    expect(prompt).toContain('$300–$500');
  });

  it('embeds days since for follow-up', () => {
    const prompt = builder.build('follow-up', {
      originalMessage: 'Initial proposal',
      daysSince: 7,
      prospectContext: 'B2B SaaS billing',
    });
    expect(prompt).toContain('7 days');
  });
});
