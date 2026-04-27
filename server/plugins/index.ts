export interface Plugin {
  name: string;
  version: string;
  description?: string;
  
  // Lifecycle hooks
  onLoad?(context: PluginContext): Promise<void>;
  onUnload?(): Promise<void>;
  
  // Event handlers
  onMessage?(message: MessageContext): Promise<void | string>;
  onAgentStart?(context: AgentContext): Promise<void>;
  onAgentEnd?(context: AgentContext): Promise<void>;
}

export interface PluginContext {
  server: any;
  convex: any;
  chat: any;
  ai: any;
  config: Record<string, any>;
}

export interface MessageContext {
  from: string;
  to: string;
  body: string;
  direction: "inbound" | "outbound";
}

export interface AgentContext {
  conversationId: string;
  messages: any[];
  tools: string[];
}

let loadedPlugins: Map<string, Plugin> = new Map();

export async function loadPlugins(): Promise<void> {
  const pluginDirs = process.env.PLUGIN_DIRS?.split(",") || ["./plugins"];
  
  for (const dir of pluginDirs) {
    await loadFromDirectory(dir);
  }
  
  await loadFromNpm();
  
  if (loadedPlugins.size > 0) {
    console.log(`[plugins] Loaded: ${Array.from(loadedPlugins.keys()).join(", ")}`);
  }
}

async function loadFromDirectory(dir: string): Promise<void> {
  const { existsSync, readdir } = await import("node:fs/promises");
  const { resolve } = await import("node:path");
  
  if (!existsSync(dir)) return;
  
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      
      const pluginPath = resolve(dir, entry.name);
      const pkgPath = resolve(pluginPath, "package.json");
      
      if (existsSync(pkgPath)) {
        try {
          const plugin = await import(pluginPath);
          await loadPlugin(plugin.default || plugin);
        } catch (e) {
          console.log(`[plugins] Failed to load ${entry.name}:`, (e as Error).message);
        }
      }
    }
  } catch {}
}

async function loadFromNpm(): Promise<void> {
  const packages = process.env.PLUGINS?.split(",").map(s => s.trim()) || [];
  
  for (const pkg of packages) {
    if (!pkg) continue;
    
    try {
      const plugin = await import(pkg);
      await loadPlugin(plugin.default || plugin);
    } catch (e) {
      console.log(`[plugins] Failed to load ${pkg}:`, (e as Error).message);
    }
  }
}

async function loadPlugin(plugin: Plugin): Promise<void> {
  await plugin.onLoad?.({
    server: null,
    convex: null,
    chat: null,
    ai: null,
    config: {},
  });
  
  loadedPlugins.set(plugin.name, plugin);
}

export function getPlugin(name: string): Plugin | undefined {
  return loadedPlugins.get(name);
}

export function getAllPlugins(): Plugin[] {
  return Array.from(loadedPlugins.values());
}

export async function onMessage(message: MessageContext): Promise<void | string> {
  for (const plugin of loadedPlugins.values()) {
    const result = await plugin.onMessage?.(message);
    if (result) return result;
  }
}

export async function onAgentStart(context: AgentContext): Promise<void> {
  for (const plugin of loadedPlugins.values()) {
    await plugin.onAgentStart?.(context);
  }
}

export async function onAgentEnd(context: AgentContext): Promise<void> {
  for (const plugin of loadedPlugins.values()) {
    await plugin.onAgentEnd?.(context);
  }
}