import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import type { Monitor } from "./monitorRegistry.js";
import type { ScoredEvent } from "./hotEventScorer.js";

function knowledgeDir(): string {
  return path.resolve(process.env.AGNET_KNOWLEDGE_DIR || config.paths.knowledgeDir);
}

export async function writeMonitorDigest(monitor: Monitor, events: ScoredEvent[]): Promise<string> {
  const dir = path.join(knowledgeDir(), "monitors", monitor.id);
  await fs.mkdir(dir, { recursive: true });
  const day = new Date().toISOString().slice(0, 10);
  const file = path.join(dir, `${day}.md`);
  const content = [
    `# ${monitor.query} — ${day}`,
    "",
    `Monitor type: ${monitor.type}`,
    `Run at: ${new Date().toISOString()}`,
    "",
    ...events.map((event) => [
      `## ${event.title}`,
      "",
      event.summary,
      "",
      `- Relevant: ${event.isRelevant}`,
      `- Importance: ${event.importanceScore}`,
      `- Urgency: ${event.urgencyScore}`,
      `- Confidence: ${event.confidence}`,
      `- Push: ${event.shouldPush}`,
      `- Why it matters: ${event.whyItMatters}`,
      event.url ? `- Source: ${event.url}` : "- Source: n/a",
      "",
    ].join("\n")),
  ].join("\n");
  await fs.writeFile(file, content, "utf8");
  return file;
}
