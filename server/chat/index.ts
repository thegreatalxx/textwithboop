import { ChatProvider, ChatMessage } from "./types.js";
import { SendblueChatProvider } from "../sendblue.js";
import { TwilioChatProvider } from "./twilio.js";
import { TelegramChatProvider } from "./telegram.js";
import { SlackChatProvider } from "./slack.js";
import { DiscordChatProvider } from "./discord.js";

const PROVIDER_CLASSES = {
  sendblue: SendblueChatProvider,
  twilio: TwilioChatProvider,
  telegram: TelegramChatProvider,
  slack: SlackChatProvider,
  discord: DiscordChatProvider,
};

export type ProviderName = keyof typeof PROVIDER_CLASSES;

let activeProvider: ChatProvider | null = null;
let providers: Map<string, ChatProvider> = new Map();

export async function loadChatProviders(): Promise<void> {
  const configured: ChatProvider[] = [];
  
  if (process.env.SENDBLUE_API_KEY && process.env.SENDBLUE_API_SECRET) {
    try {
      const sendblue = new SendblueChatProvider();
      providers.set("sendblue", sendblue);
      configured.push(sendblue);
    } catch {}
  }
  
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    try {
      const twilio = new TwilioChatProvider();
      providers.set("twilio", twilio);
      configured.push(twilio);
    } catch {}
  }
  
  if (process.env.TELEGRAM_BOT_TOKEN) {
    try {
      const telegram = new TelegramChatProvider();
      providers.set("telegram", telegram);
      configured.push(telegram);
    } catch {}
  }
  
  if (process.env.SLACK_BOT_TOKEN) {
    try {
      const slack = new SlackChatProvider();
      providers.set("slack", slack);
      configured.push(slack);
    } catch {}
  }
  
  if (process.env.DISCORD_BOT_TOKEN) {
    try {
      const discord = new DiscordChatProvider();
      providers.set("discord", discord);
      configured.push(discord);
    } catch {}
  }
  
  if (configured.length === 0) {
    console.log("[chat] No chat providers configured");
    return;
  }
  
  const preferred = process.env.CHAT_PROVIDER || configured[0].name;
  activeProvider = providers.get(prepared) || configured[0];
  
  console.log(`[chat] Active provider: ${activeProvider.name}`);
  console.log(`[chat] Available: ${configured.map(p => p.name).join(", ")}`);
}

export function getChatProvider(name?: string): ChatProvider | null {
  if (name) return providers.get(name) || null;
  return activeProvider;
}

export function getAllProviders(): ChatProvider[] {
  return Array.from(providers.values());
}

export function isConfigured(provider: string): boolean {
  return providers.has(provider);
}

export function getProviderName(): string {
  return activeProvider?.name || "none";
}