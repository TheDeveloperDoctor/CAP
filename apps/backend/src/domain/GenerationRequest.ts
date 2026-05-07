import type { GenerationMode } from './GenerationMode';
import type { ProposalInputs } from './ProposalInputs';
import type { ColdDmInputs } from './ColdDmInputs';
import type { FollowUpInputs } from './FollowUpInputs';
import type { AuditPitchInputs } from './AuditPitchInputs';

export type GenerationInputs =
  | { mode: 'proposal'; inputs: ProposalInputs }
  | { mode: 'cold-dm'; inputs: ColdDmInputs }
  | { mode: 'follow-up'; inputs: FollowUpInputs }
  | { mode: 'audit-pitch'; inputs: AuditPitchInputs };

export interface GenerationRequest {
  readonly mode: GenerationMode;
  readonly inputs: ProposalInputs | ColdDmInputs | FollowUpInputs | AuditPitchInputs;
}

export interface GenerationResponse {
  readonly output: string;
}
