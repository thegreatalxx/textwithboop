import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider, AIMessage, AICompletion, AIStreamChunk, BaseAIProvider } from "../types.js";

export class GeminiAIProvider extends BaseAIProvider {
  name = "gemini";
  model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  
  private client: GoogleGenerativeAI;
  private generationConfig: any;
  
  constructor() {
    super();
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (apiKey) {
      this.client = new GoogleGenerativeAI(apiKey);
      this.generationConfig = {
        temperature: 1,
        maxOutputTokens: 4096,
      };
    } else {
      throw new Error("GEMINI_API_KEY not configured");
    }
  }
  
  private convertMessages(messages: AIMessage[]): any {
    const parts: { text: string }[] = [];
    
    for (const msg of messages) {
      if (msg.role === "system") continue;
      parts.push({ text: msg.content });
    }
    
    return parts;
  }
  
  async complete(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): Promise<AICompletion> {
    const model = this.client.getGenerativeModel({
      model: options?.model || this.model,
      generationConfig: {
        ...this.generationConfig,
        temperature: options?.temperature || this.generationConfig.temperature,
        maxOutputTokens: options?.maxTokens || this.generationConfig.maxOutputTokens,
      },
    });
    
    const prompt = this.convertMessages(messages);
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    return {
      content: text,
      model: options?.model || this.model,
    };
  }
  
  async *stream(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): AsyncGenerator<AIStreamChunk> {
    const model = this.client.getGenerativeModel({
      model: options?.model || this.model,
      generationConfig: {
        ...this.generationConfig,
        temperature: options?.temperature || this.generationConfig.temperature,
        maxOutputTokens: options?.maxTokens || this.generationConfig.maxOutputTokens,
      },
    });
    
    const prompt = this.convertMessages(messages);
    const result = await model.generateContentStream(prompt);
    
    for await (const chunk of result) {
      const text = chunk.text();
      if (text) {
        yield {
          content: text,
          delta: text,
        };
      }
    }
  }
}