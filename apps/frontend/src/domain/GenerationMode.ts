export const GENERATION_MODES = ['proposal', 'cold-dm', 'follow-up', 'audit-pitch'] as const;

export type GenerationMode = (typeof GENERATION_MODES)[number];

export const MODE_LABELS: Readonly<Record<GenerationMode, string>> = {
  proposal: 'Proposal',
  'cold-dm': 'Cold DM',
  'follow-up': 'Follow-up',
  'audit-pitch': 'Audit pitch',
};
