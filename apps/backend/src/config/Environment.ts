import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { z } from 'zod';

// Resolve .env from cwd first, then walk up to support running scripts from
// apps/backend/ while .env lives at the monorepo root.
const candidates: string[] = (() => {
  const list: string[] = [];
  let dir = process.cwd();
  for (let i = 0; i < 5; i += 1) {
    list.push(path.join(dir, '.env'));
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return list;
})();
for (const p of candidates) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
    break;
  }
}

const Schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  LLM_PROVIDER: z.enum(['deepseek', 'gemini']).default('deepseek'),

  DEEPSEEK_API_KEY: z.string().default(''),
  DEEPSEEK_BASE_URL: z.string().url().default('https://api.deepseek.com'),
  DEEPSEEK_MODEL: z.string().min(1).default('deepseek-chat'),
  DEEPSEEK_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  DEEPSEEK_MAX_TOKENS: z.coerce.number().int().positive().default(1000),

  GEMINI_API_KEY: z.string().default(''),
  GEMINI_BASE_URL: z.string().url().default('https://generativelanguage.googleapis.com'),
  GEMINI_MODEL: z.string().min(1).default('gemini-2.0-flash'),
  GEMINI_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  GEMINI_MAX_TOKENS: z.coerce.number().int().positive().default(1000),

  DATABASE_PATH: z.string().min(1).default('./data/cap.db'),

  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 chars'),
  JWT_TTL_SECONDS: z.coerce.number().int().positive().default(86_400),
  COOKIE_SECURE: z
    .union([z.literal('true'), z.literal('false'), z.boolean()])
    .transform((v) => v === true || v === 'true')
    .default(false),
  COOKIE_DOMAIN: z.string().optional(),

  SEED_EMAIL: z.string().email().default('harisahmed510.00@gmail.com'),
  SEED_PASSWORD: z.string().min(8).default('12345aA@'),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
});

export type EnvConfig = z.infer<typeof Schema>;

export class Environment {
  private static cached: EnvConfig | undefined;

  public static load(): EnvConfig {
    if (Environment.cached) return Environment.cached;
    const parsed = Schema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(`Invalid environment: ${parsed.error.message}`);
    }
    Environment.cached = parsed.data;
    return parsed.data;
  }

  public static reset(): void {
    Environment.cached = undefined;
  }
}
