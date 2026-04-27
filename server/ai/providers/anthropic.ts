import Anthropic from "@anthropic-ai/sdk";
import { AIProvider, AIMessage, AICompletion, AIStreamChunk, BaseAIProvider } from "../types.js";

export class AnthropicAIProvider extends BaseAIProvider {
  name = "anthropic";
  model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6-20250514";
  
  private client: Anthropic;
  
  constructor() {
    super();
    const apiKey = process.env.ANTHROPIC_API_KEY;
    
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    } else {
      throw new Error("ANTHROPIC_API_KEY not configured");
    }
  }
  
  async complete(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): Promise<AICompletion> {
    const system = messages.find(m => m.role === "system")?.content || "";
    const userMessages = messages.filter(m => m.role !== "system");
    
    const result = await this.client.messages.create({
      model: options?.model || this.model,
      max_tokens: options?.maxTokens || 4096,
      temperature: options?.temperature || 1,
      system,
      messages: userMessages.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });
    
    const content = result.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type");
    }
    
    return {
      content: content.text,
      model: result.model,
      usage: {
        inputTokens: result.usage.input_tokens,
        outputTokens: result.usage.output_tokens,
        totalTokens: result.usage.input_tokens + result.usage.output_tokens,
      },
    };
  }
  
  async *stream(
    messages: AIMessage[],
    options?: { model?: string; temperature?: number; maxTokens?: number }
  ): AsyncGenerator<AIStreamChunk> {
    const system = messages.find(m => m.role === "system")?.content || "";
    const userMessages = messages.filter(m => m.role !== "system");
    
    const stream = await this.client.messages.stream({
      model: options?.model || this.model,
      max_tokens: options?.maxTokens || 4096,
      temperature: options?.temperature || 1,
      system,
      messages: userMessages.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });
    
    for await (const chunk of stream) {
      if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
        yield {
          content: chunk.delta.text,
          delta: chunk.delta.text,
        };
      }
    }
  }
}