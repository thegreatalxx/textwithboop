import { ChatMessage, BaseChatProvider } from "./types.js";

const API_BASE = "https://discord.com/api/v10";

export class DiscordChatProvider extends BaseChatProvider {
  name = "discord";
  
  private token: string;
  private applicationId: string;
  private webhookHandler?: (message: ChatMessage) => void;
  
  constructor() {
    super();
    this.token = process.env.DISCORD_BOT_TOKEN || "";
    this.applicationId = process.env.DISCORD_APPLICATION_ID || "";
    
    if (!this.token) {
      throw new Error("DISCORD_BOT_TOKEN not configured");
    }
  }
  
  private async apiCall(endpoint: string, params: Record<string, any> = {}): Promise<any> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bot ${this.token}`,
      },
      body: JSON.stringify(params),
    });
    return res.json();
  }
  
  private async apiGet(endpoint: string): Promise<any> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Authorization": `Bot ${this.token}`,
      },
    });
    return res.json();
  }
  
  async sendMessage(channelId: string, body: string): Promise<string> {
    const result = await this.apiCall(`/channels/${channelId}/messages`, {
      content: body,
    });
    
    if (result.message) throw new Error(result.message);
    return result.id;
  }
  
  async sendTypingIndicator(channelId: string): Promise<void> {
    await this.apiCall(`/channels/${channelId}/typing`);
  }
  
  registerWebhook(path: string, handler: (message: ChatMessage) => void): void {
    this.webhookHandler = handler;
  }
  
  async getMe(): Promise<{ id: string; name: string; phoneNumber?: string }> {
    const result = await this.apiGet("/users/@me");
    
    return {
      id: result.id,
      name: result.username,
    };
  }
  
  handleInteraction(interaction: Record<string, any>): void {
    if (!this.webhookHandler) return;
    
    const type = interaction.type;
    
    if (type === 1) {
      return;
    }
    
    if (type === 2) {
      return;
    }
    
    if (type === 3) {
      return;
    }
    
    if (type === 4) {
      return;
    }
    
    const data = interaction.data;
    const member = interaction.member;
    const message = interaction.message;
    
    const chatMessage: ChatMessage = {
      id: String(interaction.id),
      from: member?.id || interaction.user?.id || "",
      to: interaction.channel_id || "",
      body: data?.options?.[0]?.value || data?.custom_id || message?.content || "",
      timestamp: interaction.id ? parseInt(interaction.id) >> 22 + 1420070400000 : Date.now(),
      direction: "inbound",
    };
    
    this.webhookHandler(chatMessage);
  }
}