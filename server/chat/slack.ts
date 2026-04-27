import { ChatMessage, BaseChatProvider } from "./types.js";

const API_BASE = "https://slack.com/api";

export class SlackChatProvider extends BaseChatProvider {
  name = "slack";
  
  private token: string;
  private webhookHandler?: (message: ChatMessage) => void;
  
  constructor() {
    super();
    this.token = process.env.SLACK_BOT_TOKEN || "";
    if (!this.token) {
      throw new Error("SLACK_BOT_TOKEN not configured");
    }
  }
  
  private async apiCall(method: string, params: Record<string, string> = {}): Promise<any> {
    const res = await fetch(`${API_BASE}/${method}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.token}`,
      },
      body: JSON.stringify(params),
    });
    return res.json();
  }
  
  async sendMessage(channel: string, body: string): Promise<string> {
    const result = await this.apiCall("chat.postMessage", {
      channel,
      text: body,
      mrkdwn: true,
    });
    
    if (!result.ok) throw new Error(result.error);
    return result.ts;
  }
  
  async sendTypingIndicator(channel: string): Promise<void> {
    await this.apiCall("chat.postEphemeral", {
      channel,
      user: channel,
      text: "...",
    });
  }
  
  registerWebhook(path: string, handler: (message: ChatMessage) => void): void {
    this.webhookHandler = handler;
  }
  
  async getMe(): Promise<{ id: string; name: string; phoneNumber?: string }> {
    const result = await this.apiCall("auth.test");
    
    if (!result.ok) throw new Error(result.error);
    
    return {
      id: result.user_id,
      name: result.user,
    };
  }
  
  handleEvent(event: Record<string, any>): void {
    if (!this.webhookHandler) return;
    
    const chatMessage: ChatMessage = {
      id: event.ts || String(Date.now()),
      from: event.user || event.channel || "",
      to: event.channel || "",
      body: event.text || "",
      timestamp: parseInt(event.ts) * 1000 || Date.now(),
      direction: "inbound",
    };
    
    this.webhookHandler(chatMessage);
  }
}