import type { GenerationMode } from '../domain/GenerationMode';
import type { LlmProvider } from '../domain/LlmProvider';
import type { GenerationRecord } from '../domain/Generation';
import type { LlmClient } from './LlmClient';
import type { PromptBuilder } from './PromptBuilder';
import type { GenerationRepository } from '../repositories/GenerationRepository';

export interface GenerationOutcome {
  readonly output: string;
  readonly record: GenerationRecord;
}

export class GenerationService {
  private readonly promptBuilder: PromptBuilder;
  private readonly llm: LlmClient;
  private readonly provider: LlmProvider;
  private readonly repo: GenerationRepository;

  constructor(
    promptBuilder: PromptBuilder,
    llm: LlmClient,
    provider: LlmProvider,
    repo: GenerationRepository,
  ) {
    this.promptBuilder = promptBuilder;
    this.llm = llm;
    this.provider = provider;
    this.repo = repo;
  }

  public async generate(
    userId: string,
    mode: GenerationMode,
    inputs: Readonly<Record<string, unknown>>,
    correlationId: string,
  ): Promise<GenerationOutcome> {
    const prompt = this.promptBuilder.build(mode, inputs);
    const output = await this.llm.complete(prompt, correlationId);
    const record = await this.repo.create({ userId, mode, provider: this.provider, inputs, output });
    return { output, record };
  }
}
