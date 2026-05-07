import { describe, expect, it, vi } from 'vitest';
import { GenerationService } from '../../src/services/GenerationService';
import { PromptBuilder } from '../../src/services/PromptBuilder';
import type { LlmClient } from '../../src/services/LlmClient';
import type { GenerationRepository } from '../../src/repositories/GenerationRepository';
import type { GenerationRecord } from '../../src/domain/Generation';

function fakeRepo(): GenerationRepository {
  const create = vi.fn().mockImplementation(async (input) => {
    const now = new Date();
    return {
      id: 'gen-1',
      userId: input.userId,
      mode: input.mode,
      provider: input.provider,
      inputs: input.inputs,
      output: input.output,
      tags: [],
      notes: '',
      status: 'draft',
      nextFollowupAt: null,
      createdAt: now,
      updatedAt: now,
    } satisfies GenerationRecord;
  });
  return { create } as unknown as GenerationRepository;
}

describe('GenerationService', () => {
  it('builds a prompt, calls the LLM, persists the record', async () => {
    const llm: LlmClient = { complete: vi.fn().mockResolvedValue('GENERATED OUTPUT') };
    const repo = fakeRepo();
    const service = new GenerationService(new PromptBuilder(), llm, 'deepseek', repo);
    const result = await service.generate(
      'user-1',
      'proposal',
      {
        jobDescription: 'Production RAG migration, eval loops needed.',
        platform: 'upwork',
        tone: 'senior-direct',
      },
      'corr-123',
    );
    expect(result.output).toBe('GENERATED OUTPUT');
    expect(result.record.id).toBe('gen-1');
    expect(result.record.userId).toBe('user-1');
    expect(result.record.provider).toBe('deepseek');
    expect((llm.complete as ReturnType<typeof vi.fn>).mock.calls[0]![1]).toBe('corr-123');
    expect((repo.create as ReturnType<typeof vi.fn>).mock.calls[0]![0]).toMatchObject({
      userId: 'user-1',
      mode: 'proposal',
      provider: 'deepseek',
      output: 'GENERATED OUTPUT',
    });
  });

  it('does not persist when the LLM call fails', async () => {
    const llm: LlmClient = { complete: vi.fn().mockRejectedValue(new Error('upstream down')) };
    const repo = fakeRepo();
    const service = new GenerationService(new PromptBuilder(), llm, 'gemini', repo);
    await expect(
      service.generate(
        'user-1',
        'cold-dm',
        { target: 'Founder of an AI scheduling startup', platform: 'linkedin', goal: 'book-call' },
        'corr-1',
      ),
    ).rejects.toThrow('upstream down');
    expect(repo.create).not.toHaveBeenCalled();
  });
});
