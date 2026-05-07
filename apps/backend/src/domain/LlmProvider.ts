export const LLM_PROVIDERS = ['deepseek', 'gemini'] as const;
export type LlmProvider = (typeof LLM_PROVIDERS)[number];
