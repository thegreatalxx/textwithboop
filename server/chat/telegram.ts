import { ChatMessage, BaseChatProvider } from "./types.js";

const API_BASE = "https://api.telegram.org";

export class TelegramChatProvider extends BaseChatProvider {
  name = "telegram";
  
  private token: string;
  private webhookHandler?: (message: ChatMessage) => void;
  
  constructor() {
    super();
    this.token = process.env.TELEGRAM_BOT_TOKEN || "";
    if (!this.token) {
      throw new Error("TELEGRAM_BOT_TOKEN not configured");
    }
  }
  
  private async apiCall(method: string, params: Record<string, string> = {}): Promise<any> {
    const url = `${API_BASE}/bot${this.token}/${method}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    return res.json();
  }
  
  async sendMessage(chatId: string, body: string): Promise<string> {
    const result = await this.apiCall("sendMessage", {
      chat_id: chatId,
      text: body,
      parse_mode: "Markdown",
    });
    
    if (!result.ok) throw new Error(result.description);
    return String(result.result.message_id);
  }
  
  async sendTypingIndicator(chatId: string): Promise<void> {
    await this.apiCall("sendChatAction", {
      chat_id: chatId,
      action: "typing",
    });
  }
  
  registerWebhook(path: string, handler: (message: ChatMessage) => void): void {
    this.webhookHandler = handler;
  }
  
  async getMe(): Promise<{ id: string; name: string; phoneNumber?: string }> {
    const result = await this.apiCall("getMyInfo");
    
    if (!result.ok) throw new Error(result.description);
    
    return {
      id: String(result.result.id),
      name: result.result.name || result.result.first_name,
    };
  }
  
  handleUpdate(update: Record<string, any>): void {
    if (!this.webhookHandler) return;
    
    const message = update.message;
    if (!message || !message.text) return;
    
    const chatMessage: ChatMessage = {
      id: String(message.message_id),
      from: String(message.from?.id || message.chat.id),
      to: String(message.chat.id),
      body: message.text,
      timestamp: message.date * 1000,
      direction: "inbound",
    };
    
    this.webhookHandler(chatMessage);
  }
}