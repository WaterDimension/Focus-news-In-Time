import { containsSecret } from "./piiRedaction.js";

export type MemoryCategory = "user_profile" | "preference" | "project_context" | "temporary_context" | "sensitive" | "secret" | "not_memory";
export type MemoryDecision = "store" | "ask_confirmation" | "reject" | "ignore";

export interface MemoryCandidate {
  text: string;
  category: MemoryCategory;
  confidence: "low" | "medium" | "high";
  sensitivity: "low" | "medium" | "high";
  howToApply?: string;
}

export function decideMemory(candidate: MemoryCandidate): MemoryDecision {
  if (containsSecret(candidate.text) || candidate.category === "secret") return "reject";
  if (candidate.category === "not_memory" || candidate.category === "temporary_context") return "ignore";
  if (candidate.category === "sensitive" || candidate.sensitivity === "high") return "ask_confirmation";
  if (candidate.confidence === "low") return "ask_confirmation";
  return "store";
}
