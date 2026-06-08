import Anthropic from "@anthropic-ai/sdk";
import { config, DEFAULT_MODEL } from "../config.js";

let singleton: Anthropic | undefined;

export function getAnthropicClient(): Anthropic {
  if (!singleton) {
    singleton = new Anthropic({ apiKey: config.anthropic.apiKey });
  }
  return singleton;
}

export const claudeDefaults = {
  model: config.anthropic.model || DEFAULT_MODEL,
  maxTokens: 16_000,
  streamingMaxTokens: 64_000,
  thinking: { type: "adaptive" as const },
  outputConfig: { effort: "high" as const },
};

export function hasAnthropicKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || config.anthropic.apiKey);
}
