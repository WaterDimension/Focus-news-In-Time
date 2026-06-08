import { loadMcpConfig, type McpServerConfig } from "./mcpConfig.js";

export interface McpToolSummary {
  server: string;
  name: string;
  description: string;
}

export async function listConfiguredMcpServers(): Promise<McpServerConfig[]> {
  return (await loadMcpConfig()).servers;
}

export async function listMcpTools(): Promise<McpToolSummary[]> {
  const servers = await listConfiguredMcpServers();
  // First-version adapter: exposes configured servers and placeholder tool summaries.
  // Real MCP discovery can be added with @modelcontextprotocol/sdk once a concrete server transport is configured.
  return servers.map((server) => ({
    server: server.name,
    name: `${server.name}_tools`,
    description: server.description || `MCP server ${server.name}. Call tools from this server when the user asks for capabilities provided by ${server.name}.`,
  }));
}
