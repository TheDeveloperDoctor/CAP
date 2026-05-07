import { Profile } from './Profile';
import type { PromptInputs, PromptTemplate } from './PromptTemplate';
import type { AuditPitchInputs } from '../domain/AuditPitchInputs';

export class AuditPitchPrompt implements PromptTemplate {
  public build(raw: PromptInputs): string {
    const inputs = raw as unknown as AuditPitchInputs;
    const priceLabel = inputs.priceBand === '200-300' ? '$200–$300' : '$300–$500';
    return [
      '# PROFILE',
      Profile.TEXT,
      '',
      '# TASK',
      `Write a paid technical audit pitch (${priceLabel}).`,
      '',
      '# CONTEXT — Prospect stack',
      inputs.stack.trim(),
      '',
      '# CONTEXT — Stated problem',
      inputs.statedProblem.trim(),
      '',
      '# RULES',
      '- 120–160 words.',
      '- Name ONE specific technical bottleneck likely lurking in the stack — be concrete.',
      '- Position the audit as the next logical step, not the full engagement.',
      '- Reference one relevant project from the profile (Hard Talk, Fitmeal, video pipeline, Stripe billing).',
      `- Offer the paid audit at ${priceLabel} explicitly.`,
      '- Tone: senior engineer who already spotted the problem. Never salesy.',
      '- Output ONLY the pitch — no preamble, no signoff.',
    ].join('\n');
  }
}
