import { VoiceProvider } from "./types.js";
import { OpenAIVoiceProvider } from "./providers/openai.js";
import { ElevenLabsVoiceProvider } from "./providers/elevenlabs.js";

let activeVoiceProvider: VoiceProvider | null = null;
let providers: Map<string, VoiceProvider> = new Map();

export async function loadVoiceProviders(): Promise<void> {
  const configured: VoiceProvider[] = [];
  
  if (process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY) {
    try {
      const openai = new OpenAIVoiceProvider();
      providers.set("openai", openai);
      configured.push(openai);
    } catch (e) {
      console.log("[voice] OpenAI not configured:", (e as Error).message);
    }
  }
  
  if (process.env.ELEVENLABS_API_KEY) {
    try {
      const eleven = new ElevenLabsVoiceProvider();
      providers.set("elevenlabs", eleven);
      configured.push(eleven);
    } catch (e) {
      console.log("[voice] ElevenLabs not configured:", (e as Error).message);
    }
  }
  
  if (configured.length === 0) {
    console.log("[voice] No voice providers configured");
    return;
  }
  
  const preferred = process.env.VOICE_PROVIDER || configured[0].name;
  activeVoiceProvider = providers.get(preferred) || configured[0];
  
  console.log(`[voice] Active provider: ${activeVoiceProvider.name}`);
}

export function getVoiceProvider(name?: string): VoiceProvider | null {
  if (name) return providers.get(name) || null;
  return activeVoiceProvider;
}

export function getAllVoiceProviders(): VoiceProvider[] {
  return Array.from(providers.values());
}

export function isVoiceConfigured(provider: string): boolean {
  return providers.has(provider);
}