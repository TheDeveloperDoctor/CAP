import { ConfigError } from '../errors/ConfigError';
import type { EnvConfig } from '../config/Environment';
import type { LlmProvider } from '../domain/LlmProvider';
import type { LlmClient } from './LlmClient';
import { DeepSeekClient } from './DeepSeekClient';
import { GeminiClient } from './GeminiClient';

type Builder = (env: EnvConfig) => LlmClient;

const BUILDERS: Readonly<Record<LlmProvider, Builder>> = {
  deepseek: (env) => {
    if (!env.DEEPSEEK_API_KEY) {
      throw new ConfigError('LLM_PROVIDER=deepseek but DEEPSEEK_API_KEY is empty');
    }
    return new DeepSeekClient({
      apiKey: env.DEEPSEEK_API_KEY,
      baseUrl: env.DEEPSEEK_BASE_URL,
      model: env.DEEPSEEK_MODEL,
      timeoutMs: env.DEEPSEEK_TIMEOUT_MS,
      maxTokens: env.DEEPSEEK_MAX_TOKENS,
    });
  },
  gemini: (env) => {
    if (!env.GEMINI_API_KEY) {
      throw new ConfigError('LLM_PROVIDER=gemini but GEMINI_API_KEY is empty');
    }
    return new GeminiClient({
      apiKey: env.GEMINI_API_KEY,
      baseUrl: env.GEMINI_BASE_URL,
      model: env.GEMINI_MODEL,
      timeoutMs: env.GEMINI_TIMEOUT_MS,
      maxTokens: env.GEMINI_MAX_TOKENS,
    });
  },
};

export class LlmClientFactory {
  public static build(env: EnvConfig): LlmClient {
    return BUILDERS[env.LLM_PROVIDER](env);
  }
}
