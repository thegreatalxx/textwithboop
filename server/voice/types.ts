export interface AudioMessage {
  id: string;
  audioUrl: string;
  duration?: number;
  transcript?: string;
}

export interface VoiceProvider {
  name: string;
  
  // Speech to Text
  transcribe(audioUrl: string): Promise<string>;
  transcribeFile(audioBuffer: Buffer, format: string): Promise<string>;
  
  // Text to Speech
  speak(text: string, options?: {
    voice?: string;
    speed?: number;
    model?: string;
  }): Promise<Buffer>;
  
  // Audio
  getVoices(): Promise<Voice[]>;
}

export interface Voice {
  id: string;
  name: string;
  gender: "male" | "female" | "neutral";
  language: string;
}

export abstract class BaseVoiceProvider implements VoiceProvider {
  abstract name: string;
  
  abstract transcribe(audioUrl: string): Promise<string>;
  abstract transcribeFile(audioBuffer: Buffer, format: string): Promise<string>;
  abstract speak(text: string, options?: {
    voice?: string;
    speed?: number;
    model?: string;
  }): Promise<Buffer>;
  
  abstract getVoices(): Promise<Voice[]>;
}