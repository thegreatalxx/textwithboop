export interface ChatMessage {
  id: string;
  from: string;
  to: string;
  body: string;
  timestamp: number;
  direction: "inbound" | "outbound";
}

export interface ChatProvider {
  name: string;
  
  sendMessage(to: string, body: string): Promise<string>;  // Returns message ID
  
  sendTypingIndicator(to: string): Promise<void>;
  
  registerWebhook(path: string, handler: (message: ChatMessage) => void): void;
  
  getMe(): Promise<{ id: string; name: string; phoneNumber?: string }>;
}

export abstract class BaseChatProvider implements ChatProvider {
  abstract name: string;
  
  abstract sendMessage(to: string, body: string): Promise<string>;
  abstract sendTypingIndicator(to: string): Promise<void>;
  abstract registerWebhook(path: string, handler: (message: ChatMessage) => void): void;
  abstract getMe(): Promise<{ id: string; name: string; phoneNumber?: string }>;
  
  protected normalizeE164(phone: string): string {
    return phone.replace(/[^+\d]/g, "");
  }
}