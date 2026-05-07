export const GENERATION_STATUSES = ['draft', 'sent', 'replied', 'won', 'dead'] as const;
export type GenerationStatus = (typeof GENERATION_STATUSES)[number];

export const isGenerationStatus = (v: unknown): v is GenerationStatus =>
  typeof v === 'string' && (GENERATION_STATUSES as readonly string[]).includes(v);
