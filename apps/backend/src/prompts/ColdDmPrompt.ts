import { Profile } from './Profile';
import type { PromptInputs, PromptTemplate } from './PromptTemplate';
import type { ColdDmInputs } from '../domain/ColdDmInputs';

export class ColdDmPrompt implements PromptTemplate {
  public build(raw: PromptInputs): string {
    const inputs = raw as unknown as ColdDmInputs;
    return [
      '# PROFILE',
      Profile.TEXT,
      '',
      '# TASK',
      `Write a peer-to-peer cold DM for ${inputs.platform}. Goal: ${inputs.goal}.`,
      '',
      '# CONTEXT — Target',
      inputs.target.trim(),
      '',
      '# RULES',
      '- 60–100 words. Sounds like an engineer noticing a problem, not a freelancer pitching.',
      '- Reference something specific about the target (their product, stack, or recent post).',
      '- Forbidden phrases: "I came across your profile", "I\'d love to help", "I\'m reaching out because".',
      '- One soft CTA only — no calendly links, no "let me know if you\'re interested".',
      '- Output ONLY the DM body — no preamble, no signoff.',
    ].join('\n');
  }
}
