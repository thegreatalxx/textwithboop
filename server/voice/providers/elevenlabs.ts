import { VoiceProvider, Voice, BaseVoiceProvider } from "../types.js";

export class ElevenLabsVoiceProvider extends BaseVoiceProvider {
  name = "elevenlabs";
  
  private apiKey: string;
  private baseUrl = "https://api.elevenlabs.io/v1";
  private defaultVoice = "21m00Tcm4TlvDq8ikWAM";  // Rachel
  
  constructor() {
    super();
    this.apiKey = process.env.ELEVENLABS_API_KEY || "";
    
    if (!this.apiKey) {
      throw new Error("ELEVENLABS_API_KEY not configured");
    }
  }
  
  private async apiCall(endpoint: string, options: RequestInit = {}): Promise<any> {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": this.apiKey,
        ...options.headers,
      },
    });
    
    if (res.headers.get("content-type")?.includes("audio")) {
      return Buffer.from(await res.arrayBuffer());
    }
    
    return res.json();
  }
  
  async transcribe(audioUrl: string): Promise<string> {
    const response = await fetch(audioUrl);
    const buffer = await response.arrayBuffer();
    
    return this.transcribeFile(Buffer.from(buffer), "mp3");
  }
  
  async transcribeFile(audioBuffer: Buffer, format: string): Promise<string> {
    // ElevenLabs doesn't offer transcription, use OpenAI Whisper
    const tempFile = `/tmp/eleven_audio.${format}`;
    const { writeFile, unlink } = await import("node:fs/promises");
    
    await writeFile(tempFile, audioBuffer);
    
    const OpenAI = (await import("openai")).default;
    const client = new OpenAI();
    
    try {
      const result = await client.audio.transcriptions.create({
        file: { ...tempFile, filename: tempFile },
        model: "whisper-1",
      });
      return result.text;
    } finally {
      try { await unlink(tempFile); } catch {}
    }
  }
  
  async speak(text: string, options?: {
    voice?: string;
    speed?: number;
    model?: string;
  }): Promise<Buffer> {
    const voiceId = options?.voice || this.defaultVoice;
    
    const response = await this.apiCall(`/text-to-speech/${voiceId}`, {
      method: "POST",
      body: JSON.stringify({
        text,
        model_id: options?.model || "eleven_monolingual_v1",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          speed: options?.speed || 1.0,
        },
      }),
    });
    
    return response;
  }
  
  async getVoices(): Promise<Voice[]> {
    const response = await this.apiCall("/voices");
    
    return response.voices.map((v: any) => ({
      id: v.voice_id,
      name: v.name,
      gender: v.labels?.gender || "neutral",
      language: v.languages?.[0]?.split("-")?.[0] || "en",
    }));
  }
}