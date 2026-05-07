import { describe, expect, it } from 'vitest';
import { LlmClientFactory } from '../../src/services/LlmClientFactory';
import { ConfigError } from '../../src/errors/ConfigError';
import { DeepSeekClient } from '../../src/services/DeepSeekClient';
import { GeminiClient } from '../../src/services/GeminiClient';
import type { EnvConfig } from '../../src/config/Environment';

function baseEnv(overrides: Partial<EnvConfig> = {}): EnvConfig {
  return {
    NODE_ENV: 'test',
    PORT: 8080,
    LOG_LEVEL: 'info',
    CORS_ORIGIN: 'http://localhost:5173',
    LLM_PROVIDER: 'deepseek',
    DEEPSEEK_API_KEY: '',
    DEEPSEEK_BASE_URL: 'https://api.deepseek.com',
    DEEPSEEK_MODEL: 'deepseek-chat',
    DEEPSEEK_TIMEOUT_MS: 30_000,
    DEEPSEEK_MAX_TOKENS: 1000,
    GEMINI_API_KEY: '',
    GEMINI_BASE_URL: 'https://generativelanguage.googleapis.com',
    GEMINI_MODEL: 'gemini-2.0-flash',
    GEMINI_TIMEOUT_MS: 30_000,
    GEMINI_MAX_TOKENS: 1000,
    DATABASE_PATH: ':memory:',
    JWT_SECRET: 'test-secret-1234567890abcdef',
    JWT_TTL_SECONDS: 60,
    COOKIE_SECURE: false,
    COOKIE_DOMAIN: undefined,
    SEED_EMAIL: 'a@b.c',
    SEED_PASSWORD: 'pass1234',
    RATE_LIMIT_WINDOW_MS: 60_000,
    RATE_LIMIT_MAX: 20,
    AUTH_RATE_LIMIT_WINDOW_MS: 60_000,
    AUTH_RATE_LIMIT_MAX: 5,
    ...overrides,
  } as EnvConfig;
}

describe('LlmClientFactory', () => {
  it('returns DeepSeekClient when LLM_PROVIDER=deepseek', () => {
    const client = LlmClientFactory.build(
      baseEnv({ LLM_PROVIDER: 'deepseek', DEEPSEEK_API_KEY: 'k' }),
    );
    expect(client).toBeInstanceOf(DeepSeekClient);
  });

  it('returns GeminiClient when LLM_PROVIDER=gemini', () => {
    const client = LlmClientFactory.build(
      baseEnv({ LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'k' }),
    );
    expect(client).toBeInstanceOf(GeminiClient);
  });

  it('throws ConfigError when the selected provider is missing its API key', () => {
    expect(() => LlmClientFactory.build(baseEnv({ LLM_PROVIDER: 'gemini' }))).toThrow(ConfigError);
    expect(() => LlmClientFactory.build(baseEnv({ LLM_PROVIDER: 'deepseek' }))).toThrow(ConfigError);
  });
});
