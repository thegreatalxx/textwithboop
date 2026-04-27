import express from "express";
import { get } from "convex/server";
import { ChatMessage, getChatProvider, loadChatProviders } from "./chat/index.js";
import { getVoiceProvider, loadVoiceProviders } from "./voice/index.js";
import { handleUserMessage } from "./interaction-agent.js";
import { broadcast } from "./broadcast.js";
import { onMessage as pluginsOnMessage } from "./plugins/index.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/webhook/:provider", async (req, res) => {
  const { provider } = req.params;
  const chat = getChatProvider(provider);
  
  if (!chat) {
    res.status(404).json({ error: "Provider not configured" });
    return;
  }
  
  const { body } = req.body;
  
  const message: ChatMessage = {
    id: body.message_id || body.SmsSid || body.message_id || String(Date.now()),
    from: body.from || body.From || body.user_id || body.chat?.id || "",
    to: body.to || body.To || body.chat?.id || "",
    body: body.text || body.Body || body.content || "",
    timestamp: Date.now(),
    direction: "inbound",
  };
  
  await handleUserMessage(message.from, message.body);
  res.json({ ok: true });
});

app.post("/voice/:provider", async (req, res) => {
  const { provider } = req.params;
  const voice = getVoiceProvider(provider);
  
  if (!voice) {
    res.status(404).json({ error: "Provider not configured" });
    return;
  }
  
  const { audio_url, text, voice_id, model } = req.body;
  
  if (audio_url) {
    const transcript = await voice.transcribe(audio_url);
    res.json({ transcript });
    return;
  }
  
  if (text) {
    const audio = await voice.speak(text, { voice: voice_id, model });
    res.set("Content-Type", "audio/mpeg");
    res.send(audio);
    return;
  }
  
  res.json({ error: "Missing audio_url or text" });
});

export async function initWebhookRouter() {
  await loadChatProviders();
  await loadVoiceProviders();
}

export { app as webhookApp };