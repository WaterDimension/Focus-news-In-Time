import { z } from "zod";
import { createJsonMessage } from "../anthropic/messages.js";
import { hasAnthropicKey } from "../anthropic/client.js";
import type { Monitor } from "./monitorRegistry.js";
import type { MonitorEventCandidate } from "./eventDetector.js";

export interface ScoredEvent extends MonitorEventCandidate {
  isRelevant: boolean;
  eventType: string;
  noveltyScore: number;
  importanceScore: number;
  urgencyScore: number;
  confidence: number;
  sourceQuality: number;
  shouldPush: boolean;
  whyItMatters: string;
}

const ScoreSchema = z.object({
  isRelevant: z.boolean(),
  eventType: z.string(),
  noveltyScore: z.number(),
  importanceScore: z.number(),
  urgencyScore: z.number(),
  confidence: z.number(),
  sourceQuality: z.number(),
  shouldPush: z.boolean(),
  whyItMatters: z.string(),
});

export async function scoreEvent(monitor: Monitor, candidate: MonitorEventCandidate): Promise<ScoredEvent> {
  if (!hasAnthropicKey()) {
    return {
      ...candidate,
      isRelevant: true,
      eventType: monitor.type,
      noveltyScore: 0.5,
      importanceScore: 0.5,
      urgencyScore: 0.2,
      confidence: 0.5,
      sourceQuality: 0.3,
      shouldPush: false,
      whyItMatters: "Mock score because ANTHROPIC_API_KEY is not configured.",
    };
  }

  const score = await createJsonMessage({
    system: "Score whether a monitoring candidate matters. Be conservative: push only novel, important, source-supported events. Return JSON only.",
    user: `Monitor: ${monitor.type} / ${monitor.query}\nCandidate title: ${candidate.title}\nSummary: ${candidate.summary}\nURL: ${candidate.url ?? "n/a"}\nThreshold: ${monitor.importanceThreshold}\nReturn {isRelevant,eventType,noveltyScore,importanceScore,urgencyScore,confidence,sourceQuality,shouldPush,whyItMatters}. Scores are 0-1.`,
    schema: ScoreSchema,
    maxTokens: 2_000,
  });

  return { ...candidate, ...score, shouldPush: score.shouldPush && score.importanceScore >= monitor.importanceThreshold };
}
