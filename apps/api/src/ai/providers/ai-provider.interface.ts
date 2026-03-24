export interface IAiProvider {
  /**
   * Generates a pure text response from the LLM.
   */
  generateText(prompt: string, systemMessage?: string): Promise<string>;
  
  /**
   * Generates a structured JSON response from the LLM.
   */
  generateJson<T>(prompt: string, systemMessage?: string): Promise<T>;
}
