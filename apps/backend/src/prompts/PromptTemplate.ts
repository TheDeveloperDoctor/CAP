export type PromptInputs = Readonly<Record<string, unknown>>;

export interface PromptTemplate {
  build(inputs: PromptInputs): string;
}
