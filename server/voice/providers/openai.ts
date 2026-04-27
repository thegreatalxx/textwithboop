import OpenAI from "openai";
import { VoiceProvider, Voice, BaseVoiceProvider } from "../types.js";

export class OpenAIVoiceProvider extends BaseVoiceProvider {
  name = "openai";
  
  private client: OpenAI;
  private defaultVoice = "alloy";
  private defaultModel = "tts-1";
  
  constructor() {
    super();
    const apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY;
    
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY not configured");
    }
    
    this.client = new OpenAI({ apiKey });
  }
  
  async transcribe(audioUrl: string): Promise<string> {
    const response = await fetch(audioUrl);
    const buffer = await response.arrayBuffer();
    
    return this.transcribeFile(Buffer.from(buffer), "webm");
  }
  
  async transcribeFile(audioBuffer: Buffer, format: string): Promise<string> {
    const tempFile = `/tmp/audio.${format}`;
    const { writeFile, unlink } = await import("node:fs/promises");
    
    await writeFile(tempFile, audioBuffer);
    
    try {
      const result = await this.client.audio.transcriptions.create({
        file: await import("node:fs").then(fs => fs.createReadStream(tempFile)),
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
    const voice = options?.voice || this.defaultVoice;
    const model = options?.model || this.defaultModel;
    const speed = options?.speed || 1.0;
    
    const mp3 = await this.client.audio.speech.create({
      model,
      voice,
      input: text,
      speed,
    });
    
    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer;
  }
  
  async getVoices(): Promise<Voice[]> {
    return [
      { id: "alloy", name: "Alloy", gender: "neutral", language: "en" },
      { id: "echo", name: "Echo", gender: "male", language: "en" },
      { id: "fable", name: "Fable", gender: "male", language: "en" },
      { id: "onyx", name: "Onyx", gender: "male", language: "en" },
      { id: "nova", name: "Nova", gender: "female", language: "en" },
      { id: "shimmer", name: "Shimmer", gender: "female", language: "en" },
    ];
  }
}