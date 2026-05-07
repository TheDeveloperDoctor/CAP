import type { GenerationMode } from '../domain/GenerationMode';
import type { PromptTemplate } from '../prompts/PromptTemplate';
import { ProposalPrompt } from '../prompts/ProposalPrompt';
import { ColdDmPrompt } from '../prompts/ColdDmPrompt';
import { FollowUpPrompt } from '../prompts/FollowUpPrompt';
import { AuditPitchPrompt } from '../prompts/AuditPitchPrompt';

export class PromptBuilder {
  private readonly templates: Readonly<Record<GenerationMode, PromptTemplate>>;

  constructor(templates?: Readonly<Record<GenerationMode, PromptTemplate>>) {
    this.templates =
      templates ?? {
        proposal: new ProposalPrompt(),
        'cold-dm': new ColdDmPrompt(),
        'follow-up': new FollowUpPrompt(),
        'audit-pitch': new AuditPitchPrompt(),
      };
  }

  public build(mode: GenerationMode, inputs: Readonly<Record<string, unknown>>): string {
    return this.templates[mode].build(inputs);
  }
}
