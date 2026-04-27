import { AIProvider, AIMessage } from "./types.js";
import { AnthropicAIProvider } from "./providers/anthropic.js";
import { OpenAIProvider } from "./providers/openai.js";
import { GeminiAIProvider } from "./providers/gemini.js";
import { MistralAIProvider } from "./providers/mistral.js";

let activeProvider: AIProvider | null = null;
let providers: Map<string, AIProvider> = new Map();

export async function loadAIProviders(): Promise<void> {
  const configured: AIProvider[] = [];
  
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const anthropic = new AnthropicAIProvider();
      providers.set("anthropic", anthropic);
      configured.push(anthropic);
    } catch (e) {
      console.log("[ai] Anthropic not configured:", (e as Error).message);
    }
  }
  
  if (process.env.OPENAI_API_KEY) {
    try {
      const openai = new OpenAIProvider();
      providers.set("openai", openai);
      configured.push(openai);
    } catch (e) {
      console.log("[ai] OpenAI not configured:", (e as Error).message);
    }
  }
  
  if (process.env.GEMINI_API_KEY) {
    try {
      const gemini = new GeminiAIProvider();
      providers.set("gemini", gemini);
      configured.push(gemini);
    } catch (e) {
      console.log("[ai] Gemini not configured:", (e as Error).message);
    }
  }
  
  if (process.env.MISTRAL_API_KEY) {
    try {
      const mistral = new MistralAIProvider();
      providers.set("mistral", mistral);
      configured.push(mistral);
    } catch (e) {
      console.log("[ai] Mistral not configured:", (e as Error).message);
    }
  }
  
  if (configured.length === 0) {
    if (!process.env.ANTHROPIC_API_KEY) {
      console.log("[ai] No AI providers - will use Claude Code credentials");
    }
    return;
  }
  
  const preferred = process.env.AI_PROVIDER || configured[0].name;
  activeProvider = providers.get(preferred) || configured[0];
  
  console.log(`[ai] Active provider: ${activeProvider.name} (${activeProvider.model})`);
  console.log(`[ai] Available: ${configured.map(p => `${p.name} (${p.model})`).join(", ")}`);
}

export function getAIProvider(name?: string): AIProvider | null {
  if (name) return providers.get(name) || null;
  return activeProvider;
}

export function getAllAIProviders(): AIProvider[] {
  return Array.from(providers.values());
}

export function isAIConfigured(provider: string): boolean {
  return providers.has(provider);
}

export function getProviderName(): string {
  return activeProvider?.name || "none";
}