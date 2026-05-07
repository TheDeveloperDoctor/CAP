import { Profile } from './Profile';
import type { PromptInputs, PromptTemplate } from './PromptTemplate';
import type { FollowUpInputs } from '../domain/FollowUpInputs';

export class FollowUpPrompt implements PromptTemplate {
  public build(raw: PromptInputs): string {
    const inputs = raw as unknown as FollowUpInputs;
    return [
      '# PROFILE',
      Profile.TEXT,
      '',
      '# TASK',
      `Write a value-added follow-up to a prospect who has not replied for ${inputs.daysSince} days.`,
      '',
      '# CONTEXT — Original message',
      inputs.originalMessage.trim(),
      '',
      '# CONTEXT — Prospect context',
      inputs.prospectContext.trim(),
      '',
      '# RULES',
      '- 80–140 words.',
      '- Lead with a NEW technical insight or observation about their stack/problem.',
      '- Never use "just checking in", "bumping this", "wanted to follow up", "circling back".',
      '- End with one soft re-open question — never a hard ask.',
      '- Tone: confident peer, never desperate.',
      '- Output ONLY the follow-up body — no preamble, no signoff.',
    ].join('\n');
  }
}
