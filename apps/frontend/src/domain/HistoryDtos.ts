import type { GenerationMode } from './GenerationMode';

export const GENERATION_STATUSES = ['draft', 'sent', 'replied', 'won', 'dead'] as const;
export type GenerationStatus = (typeof GENERATION_STATUSES)[number];

export const STATUS_LABELS: Readonly<Record<GenerationStatus, string>> = {
  draft: 'Draft',
  sent: 'Sent',
  replied: 'Replied',
  won: 'Won',
  dead: 'Dead',
};

export interface GenerationItem {
  readonly id: string;
  readonly userId: string;
  readonly mode: GenerationMode;
  readonly provider: string;
  readonly inputs: Record<string, unknown>;
  readonly output: string;
  readonly tags: ReadonlyArray<string>;
  readonly notes: string;
  readonly status: GenerationStatus;
  readonly nextFollowupAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ListResponse {
  readonly items: GenerationItem[];
}

export interface ItemResponse {
  readonly item: GenerationItem;
}

export interface UpdatePayload {
  status?: GenerationStatus;
  tags?: ReadonlyArray<string>;
  notes?: string;
  nextFollowupAt?: string | null;
}

export interface ListFilters {
  status?: GenerationStatus;
  mode?: GenerationMode;
  tag?: string;
  overdueOnly?: boolean;
}
