import { z, type ZodTypeAny } from 'zod';
import { ValidationError } from '../errors/ValidationError';
import { GENERATION_MODES, type GenerationMode } from '../domain/GenerationMode';

const proposalSchema = z.object({
  jobDescription: z.string().min(20).max(8000),
  platform: z.enum(['upwork', 'linkedin', 'email', 'other']),
  tone: z.enum(['senior-direct', 'consultative', 'concise']),
});

const coldDmSchema = z.object({
  target: z.string().min(10).max(2000),
  platform: z.enum(['linkedin', 'twitter', 'email', 'slack']),
  goal: z.enum(['start-conversation', 'book-call', 'offer-audit']),
});

const followUpSchema = z.object({
  originalMessage: z.string().min(10).max(4000),
  daysSince: z.number().int().min(1).max(180),
  prospectContext: z.string().min(10).max(2000),
});

const auditPitchSchema = z.object({
  stack: z.string().min(5).max(2000),
  statedProblem: z.string().min(10).max(2000),
  priceBand: z.enum(['200-300', '300-500']),
});

const inputSchemas: Readonly<Record<GenerationMode, ZodTypeAny>> = {
  proposal: proposalSchema,
  'cold-dm': coldDmSchema,
  'follow-up': followUpSchema,
  'audit-pitch': auditPitchSchema,
};

const requestSchema = z.object({
  mode: z.enum(GENERATION_MODES),
  inputs: z.record(z.unknown()),
});

export class Validator {
  public parse(payload: unknown): { mode: GenerationMode; inputs: Record<string, unknown> } {
    const outer = requestSchema.safeParse(payload);
    if (!outer.success) {
      throw new ValidationError('Invalid request envelope', { issues: outer.error.flatten() });
    }
    const schema = inputSchemas[outer.data.mode];
    const inner = schema.safeParse(outer.data.inputs);
    if (!inner.success) {
      throw new ValidationError(`Invalid inputs for mode "${outer.data.mode}"`, {
        issues: inner.error.flatten(),
      });
    }
    return { mode: outer.data.mode, inputs: inner.data as Record<string, unknown> };
  }
}
