import type { GenerationMode } from './GenerationMode';
import type { GenerationStatus } from './GenerationStatus';
import type { LlmProvider } from './LlmProvider';

export interface GenerationRecord {
  readonly id: string;
  readonly userId: string;
  readonly mode: GenerationMode;
  readonly provider: LlmProvider;
  readonly inputs: Readonly<Record<string, unknown>>;
  readonly output: string;
  readonly tags: ReadonlyArray<string>;
  readonly notes: string;
  readonly status: GenerationStatus;
  readonly nextFollowupAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface GenerationListFilters {
  readonly status?: GenerationStatus;
  readonly mode?: GenerationMode;
  readonly tag?: string;
  readonly overdueOnly?: boolean;
  readonly limit?: number;
  readonly offset?: number;
}

export interface GenerationUpdate {
  readonly status?: GenerationStatus;
  readonly tags?: ReadonlyArray<string>;
  readonly notes?: string;
  readonly nextFollowupAt?: Date | null;
}
