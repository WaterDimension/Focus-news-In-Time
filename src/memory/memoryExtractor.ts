import { z } from "zod";
import { createJsonMessage } from "../anthropic/messages.js";
import { hasAnthropicKey } from "../anthropic/client.js";
import { decideMemory, type MemoryCandidate } from "./memoryPolicy.js";
import { storeMemory } from "./markdownMemory.js";

const CandidateSchema = z.object({
  memories: z.array(z.object({
    text: z.string(),
    category: z.enum(["user_profile", "preference", "project_context", "temporary_context", "sensitive", "secret", "not_memory"]),
    confidence: z.enum(["low", "medium", "high"]),
    sensitivity: z.enum(["low", "medium", "high"]),
    howToApply: z.string().optional(),
  })),
});

export async function extractMemoryCandidates(userText: string): Promise<MemoryCandidate[]> {
  if (!hasAnthropicKey()) return heuristicExtract(userText);
  try {
    const result = await createJsonMessage({
      system: "Extract durable user/project memories. Reject secrets. Low-sensitivity stable facts like education, role, preferences, and goals are useful. Return JSON with a memories array.",
      user: userText,
      schema: CandidateSchema,
      maxTokens: 2_000,
    });
    return result.memories;
  } catch {
    return heuristicExtract(userText);
  }
}

export async function extractAndStoreMemories(userText: string, source: string): Promise<MemoryCandidate[]> {
  const candidates = await extractMemoryCandidates(userText);
  for (const candidate of candidates) {
    const decision = decideMemory(candidate);
    if (decision === "store") await storeMemory(candidate, source);
  }
  return candidates;
}

function heuristicExtract(text: string): MemoryCandidate[] {
  const memories: MemoryCandidate[] = [];
  const studentMatch = text.match(/我(?:是|是一名|是一个)([^。！？\n]*学生)/);
  if (studentMatch) {
    memories.push({
      text: `用户是${studentMatch[1]}。`,
      category: "user_profile",
      confidence: "high",
      sensitivity: "low",
      howToApply: "解释技术概念时可使用学习、课程、软件工程和项目实践示例，但不要每次刻意提起。",
    });
  }
  const preferenceMatch = text.match(/我(?:喜欢|希望|偏好)([^。！？\n]+)/);
  if (preferenceMatch) {
    memories.push({
      text: `用户偏好：${preferenceMatch[1]}。`,
      category: "preference",
      confidence: "medium",
      sensitivity: "low",
      howToApply: "在相关输出中尊重这个偏好。",
    });
  }
  return memories;
}
