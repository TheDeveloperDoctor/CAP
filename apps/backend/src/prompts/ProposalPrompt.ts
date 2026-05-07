import { Profile } from './Profile';
import type { PromptInputs, PromptTemplate } from './PromptTemplate';
import type { ProposalInputs } from '../domain/ProposalInputs';

export class ProposalPrompt implements PromptTemplate {
  public build(raw: PromptInputs): string {
    const inputs = raw as unknown as ProposalInputs;
    return [
      '# PROFILE',
      Profile.TEXT,
      '',
      '# TASK',
      `Write an Upwork-grade proposal for the platform "${inputs.platform}" in tone "${inputs.tone}".`,
      '',
      '# CONTEXT — Job description',
      inputs.jobDescription.trim(),
      '',
      '# RULES',
      '- 150–220 words, no filler, no generic openers.',
      '- HOOK: open by mirroring the client\'s real technical problem in their own words.',
      '- INSIGHT: include one architectural observation the client likely has not considered.',
      '- PROOF: reference one or two of Haris\'s real shipped systems (Hard Talk, Fitmeal, video pipeline, Stripe billing).',
      '- CTA: low-friction close — a 20-min call OR a small paid audit. Never request a full commitment.',
      '- Tone: senior engineer noticing a problem. NOT a freelancer hunting for work.',
      '- Forbidden phrases: "I came across your profile", "I\'d love to help", "I\'m reaching out because".',
      '- Output ONLY the proposal text — no preamble, no markdown headings, no signoff.',
    ].join('\n');
  }
}
