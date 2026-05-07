export const GENERATION_MODES = ['proposal', 'cold-dm', 'follow-up', 'audit-pitch'] as const;

export type GenerationMode = (typeof GENERATION_MODES)[number];

export const isGenerationMode = (value: unknown): value is GenerationMode =>
  typeof value === 'string' && (GENERATION_MODES as readonly string[]).includes(value);
