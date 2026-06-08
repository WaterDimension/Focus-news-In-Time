import { createTextMessage } from "../anthropic/messages.js";
import { hasAnthropicKey } from "../anthropic/client.js";
import { anthropicWebTools } from "../tools/webTools.js";
import type { Monitor } from "./monitorRegistry.js";

export interface SourceCandidate {
  title: string;
  summary: string;
  url?: string;
  publishedAt?: string;
  raw?: string;
}

export async function collectSources(monitor: Monitor): Promise<SourceCandidate[]> {
  if (!hasAnthropicKey()) {
    return [{
      title: `Mock update for ${monitor.query}`,
      summary: `No ANTHROPIC_API_KEY configured, so this is a mock candidate for ${monitor.query}.`,
      url: "https://example.com/mock",
      publishedAt: new Date().toISOString(),
    }];
  }

  const prompt = `Search for the latest public updates about this ${monitor.type}: ${monitor.query}.
Return 3-8 concise candidate items as plain text lines in this format:
TITLE | SUMMARY | URL
Focus on direct statements, official announcements, credible news, or hot developments. Today's date may matter.`;

  const text = await createTextMessage({
    system: "You are a current-events source collector. Use web search/fetch tools for current public information. Return concise candidate lines only.",
    user: prompt,
    useThinking: true,
    tools: anthropicWebTools(),
    maxTokens: 4_000,
  });

  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title = line, summary = line, url] = line.split("|").map((part) => part.trim());
      return { title, summary, url, raw: line };
    });
}
