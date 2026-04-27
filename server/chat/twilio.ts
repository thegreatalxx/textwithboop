import Twilio from "twilio";
import { ChatMessage, BaseChatProvider } from "./types.js";

export class TwilioChatProvider extends BaseChatProvider {
  name = "twilio";
  
  private client: Twilio.Twilio;
  private webhookHandler?: (message: ChatMessage) => void;
  
  constructor() {
    super();
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const apiKey = process.env.TWILIO_API_KEY;
    const apiSecret = process.env.TWILIO_API_SECRET;
    
    if (accountSid && authToken) {
      this.client = Twilio(accountSid, authToken);
    } else if (accountSid && apiKey && apiSecret) {
      this.client = Twilio(accountSid, apiSecret, { apiKey });
    } else {
      throw new Error("Twilio credentials not configured");
    }
  }
  
  async sendMessage(to: string, body: string): Promise<string> {
    const normalizedTo = this.normalizeE164(to);
    
    const message = await this.client.messages.create({
      body,
      to: normalizedTo,
      from: process.env.TWILIO_FROM_NUMBER,
    });
    
    return message.sid;
  }
  
  async sendTypingIndicator(to: string): Promise<void> {
    const normalizedTo = this.normalizeE164(to);
    
    await this.client.messages.create({
      body: "",
      to: normalizedTo,
      from: process.env.TWILIO_FROM_NUMBER,
      statusCallback: "typing",
    });
  }
  
  registerWebhook(path: string, handler: (message: ChatMessage) => void): void {
    this.webhookHandler = handler;
  }
  
  async getMe(): Promise<{ id: string; name: string; phoneNumber?: string }> {
    const account = await this.client.api.v0.accounts(process.env.TWILIO_ACCOUNT_SID!).fetch();
    return {
      id: account.sid,
      name: account.friendlyName || account.sid,
      phoneNumber: process.env.TWILIO_FROM_NUMBER,
    };
  }
  
  handleIncomingMessage(body: Record<string, string>): void {
    if (!this.webhookHandler) return;
    
    const message: ChatMessage = {
      id: body.MessageSid || body.SmsSid || String(Date.now()),
      from: body.From || "",
      to: body.To || "",
      body: body.Body || body.Message || "",
      timestamp: Date.now(),
      direction: "inbound",
    };
    
    this.webhookHandler(message);
  }
}