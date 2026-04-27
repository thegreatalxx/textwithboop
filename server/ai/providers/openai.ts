import OpenAI from "openai";
import { AIProvider, AIMessage, AICompletion, AIStreamChunk, BaseAIProvider } from "../types.js";

export class OpenAIProvider extends BaseAIProvider {
  name = "openai";
  model = process.env.OPENAI_MODEL || "gpt-4o";
  
  private client: OpenAI;
  
  constructor() {
    super();
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    } else {
      throw new Error("OPENAI_API_KEY not configured");
    }
  }
  
  async complete(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): Promise<AICompletion> {
    const system = messages.find(m => m.role === "system")?.content || "";
    const filtered = messages.filter(m => m.role !== "system");
    
    const result = await this.client.chat.completions.create({
      model: options?.model || this.model,
      max_tokens: options?.maxTokens || 4096,
      temperature: options?.temperature || 1,
      messages: [
        { role: "system", content: system },
        ...filtered.map(m => ({ role: m.role, content: m.content })),
      ],
    });
    
    const choice = result.choices[0];
    if (!choice) {
      throw new Error("No choices returned");
    }
    
    return {
      content: choice.message.content || "",
      model: result.model,
      usage: {
        inputTokens: result.usage?.prompt_tokens || 0,
        outputTokens: result.usage?.completion_tokens || 0,
        totalTokens: result.usage?.total_tokens || 0,
      },
    };
  }
  
  async *stream(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): AsyncGenerator<AIStreamChunk> {
    const system = messages.find(m => m.role === "system")?.content || "";
    const filtered = messages.filter(m => m.role !== "system");
    
    const stream = await this.client.chat.completions.create({
      model: options?.model || this.model,
      max_tokens: options?.maxTokens || 4096,
      temperature: options?.temperature || 1,
      messages: [
        { role: "system", content: system },
        ...filtered.map(m => ({ role: m.role, content: m.content })),
      ],
      stream: true,
    });
    
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        yield {
          content: delta,
          delta,
        };
      }
    }
  }
}