import "dotenv/config";
import path from "node:path";

export const DEFAULT_MODEL = "claude-opus-4-8" as const;

function boolFromEnv(value: string | undefined, fallback: boolean): boolean {
  if (value == null || value === "") return fallback;
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function numberFromEnv(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
  },
  paths: {
    knowledgeDir: path.resolve(process.env.AGNET_KNOWLEDGE_DIR || "knowledge"),
    dataDir: path.resolve(process.env.AGNET_DATA_DIR || "data"),
  },
  user: {
    id: process.env.AGNET_USER_ID || "default",
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: numberFromEnv(process.env.SMTP_PORT, 587),
    secure: boolFromEnv(process.env.SMTP_SECURE, false),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || "agnet@example.com",
  },
  managedAgents: {
    environmentId: process.env.MANAGED_ENVIRONMENT_ID,
    globalMonitorAgentId: process.env.MANAGED_GLOBAL_MONITOR_AGENT_ID,
    globalMonitorAgentVersion: process.env.MANAGED_GLOBAL_MONITOR_AGENT_VERSION,
    researchAgentId: process.env.MANAGED_RESEARCH_AGENT_ID,
    researchAgentVersion: process.env.MANAGED_RESEARCH_AGENT_VERSION,
    vaultIds: (process.env.MANAGED_VAULT_IDS || "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  },
};

export function requireAnthropicKey(): void {
  if (!config.anthropic.apiKey) {
    throw new Error("ANTHROPIC_API_KEY is required for live Claude calls. Copy .env.example to .env and fill it in.");
  }
}
