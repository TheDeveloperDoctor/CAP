import type { GenerationMode } from './GenerationMode';

export interface ProposalInputs {
  jobDescription: string;
  platform: 'upwork' | 'linkedin' | 'email' | 'other';
  tone: 'senior-direct' | 'consultative' | 'concise';
}

export interface ColdDmInputs {
  target: string;
  platform: 'linkedin' | 'twitter' | 'email' | 'slack';
  goal: 'start-conversation' | 'book-call' | 'offer-audit';
}

export interface FollowUpInputs {
  originalMessage: string;
  daysSince: number;
  prospectContext: string;
}

export interface AuditPitchInputs {
  stack: string;
  statedProblem: string;
  priceBand: '200-300' | '300-500';
}

export type GenerationInputs =
  | ProposalInputs
  | ColdDmInputs
  | FollowUpInputs
  | AuditPitchInputs;

export interface GenerationRequest {
  mode: GenerationMode;
  inputs: GenerationInputs;
}

export interface GenerationResponse {
  output: string;
}

export interface ApiErrorPayload {
  error: { code: string; message: string; details?: Record<string, unknown> };
}
