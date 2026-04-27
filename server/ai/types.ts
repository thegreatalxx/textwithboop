export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface AICompletion {
  content: string;
  model: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

export interface AIStreamChunk {
  content: string;
  delta: string;
}

export interface AIProvider {
  name: string;
  model: string;
  
  complete(messages: AIMessage[], options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }): Promise<AICompletion>;
  
  *stream(messages: AIMessage[], options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }): AsyncGenerator<AIStreamChunk>;
}

export abstract class BaseAIProvider implements AIProvider {
  abstract name: string;
  abstract model: string;
  
  abstract complete(
    messages: AIMessage[],
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<AICompletion>;
  
  abstract *stream(
    messages: AIMessage[],
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): AsyncGenerator<AIStreamChunk>;
}