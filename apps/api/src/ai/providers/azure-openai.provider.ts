import { Injectable, Logger } from '@nestjs/common';
import { IAiProvider } from './ai-provider.interface';
import { AzureOpenAI } from 'openai';

@Injectable()
export class AzureOpenAiProvider implements IAiProvider {
  private readonly logger = new Logger(AzureOpenAiProvider.name);
  private client: AzureOpenAI;
  private deploymentName: string;

  constructor() {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT || "https://ebene-mn0psf9g-eastus2.cognitiveservices.azure.com/";
    const apiKey = process.env.AZURE_OPENAI_API_KEY || "7DULjS76mUGFsjjFe8uWwo2unsIeQ8PLXWt7UF2Thqs3y1OwH4OrJQQJ99CCACHYHv6XJ3w3AAA";
    const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-12-01-preview";
    this.deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "gpt-5.4-nano";

    this.client = new AzureOpenAI({
      endpoint: endpoint,
      apiKey: apiKey,
      apiVersion: apiVersion,
    });
    
    this.logger.log(`Initialized AzureOpenAI connecting to ${endpoint}`);
  }

  async generateText(prompt: string, systemMessage: string = "You are a helpful, expert legal AI assistant."): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt }
        ],
        // max_completion_tokens: 4000,
        temperature: 0.2, // Low temperature for legal reasoning
      });

      return response.choices[0]?.message?.content || "";
    } catch (error) {
      this.logger.error("Failed to generate text from Azure OpenAI", error);
      throw error;
    }
  }

  async generateJson<T>(prompt: string, systemMessage: string = "You are a helpful, expert legal AI assistant. You MUST respond with exactly valid JSON and NO markdown tags or conversational text. Return the raw JSON."): Promise<T> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt }
        ],
        max_completion_tokens: 4000,
        temperature: 0.1,
      });

      const content = response.choices[0]?.message?.content || "{}";
      return JSON.parse(content) as T;
    } catch (error) {
      this.logger.error("Failed to generate JSON from Azure OpenAI", error);
      throw error;
    }
  }
}
