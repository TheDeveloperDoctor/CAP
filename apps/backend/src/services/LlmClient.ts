export interface LlmClient {
  complete(prompt: string, correlationId: string): Promise<string>;
}
