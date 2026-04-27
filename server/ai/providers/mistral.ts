import { Mistral } from "@mistralai/mistralai";
import { AIProvider, AIMessage, AICompletion, AIStreamChunk, BaseAIProvider } from "../types.js";

export class MistralAIProvider extends BaseAIProvider {
  name = "mistral";
  model = process.env.MISTRAL_MODEL || "mistral-large-latest";
  
  private client: Mistral;
  
  constructor() {
    super();
    const apiKey = process.env.MISTRAL_API_KEY;
    
    if (apiKey) {
      this.client = new Mistral({ apiKey });
    } else {
      throw new Error("MISTRAL_API_KEY not configured");
    }
  }
  
  async complete(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): Promise<AICompletion> {
    const system = messages.find(m => m.role === "system")?.content || "";
    const filtered = messages.filter(m => m.role !== "system");
    
    const result = await this.client.chat.complete({
      model: options?.model || this.model,
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        ...filtered.map(m => ({ role: m.role, content: m.content })),
      ],
      temperature: options?.temperature || 0.7,
      maxTokens: options?.maxTokens || 4096,
    });
    
    return {
      content: result.choices?.[0]?.message?.content || "",
      model: options?.model || this.model,
      usage: {
        inputTokens: result.usage?.promptTokens || 0,
        outputTokens: result.usage?.completionTokens || 0,
        totalTokens: result.usage?.totalTokens || 0,
      },
    };
  }
  
  async *stream(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): AsyncGenerator<AIStreamChunk> {
    const system = messages.find(m => m.role === "system")?.content || "";
    const filtered = messages.filter(m => m.role !== "system");
    
    const stream = await this.client.chat.stream({
      model: options?.model || this.model,
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        ...filtered.map(m => ({ role: m.role, content: m.content })),
      ],
      temperature: options?.temperature || 0.7,
      maxTokens: options?.maxTokens || 4096,
    });
    
    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        yield {
          content: delta,
          delta,
        };
      }
    }
  }
}