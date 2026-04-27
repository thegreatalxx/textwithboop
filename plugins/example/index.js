import type { Plugin, PluginContext, MessageContext } from "../server/plugins/index.js";

export const examplePlugin: Plugin = {
  name: "example",
  version: "1.0.0",
  description: "Example plugin",
  
  async onLoad(context: PluginContext) {
    console.log("[example] Plugin loaded!");
  },
  
  async onMessage(message: MessageContext) {
    // Example: auto-reply to certain messages
    if (message.body.toLowerCase().includes("ping")) {
      return "pong";
    }
  },
  
  async onUnload() {
    console.log("[example] Plugin unloaded");
  },
};

export default examplePlugin;