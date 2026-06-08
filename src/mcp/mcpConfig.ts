import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";

export interface McpServerConfig {
  name: string;
  command?: string;
  args?: string[];
  url?: string;
  description?: string;
}

export interface McpConfigFile {
  servers: McpServerConfig[];
}

export const mcpConfigPath = () => path.join(config.paths.dataDir, "mcp.config.json");

export async function loadMcpConfig(): Promise<McpConfigFile> {
  try {
    return JSON.parse(await fs.readFile(mcpConfigPath(), "utf8")) as McpConfigFile;
  } catch {
    return { servers: [] };
  }
}

export async function saveMcpConfig(file: McpConfigFile): Promise<void> {
  await fs.mkdir(config.paths.dataDir, { recursive: true });
  await fs.writeFile(mcpConfigPath(), JSON.stringify(file, null, 2), "utf8");
}
