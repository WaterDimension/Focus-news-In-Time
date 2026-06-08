import crypto from "node:crypto";
import type { SourceCandidate } from "./sourceCollectors.js";

export interface MonitorEventCandidate extends SourceCandidate {
  id: string;
  fingerprint: string;
}

export function normalizeCandidates(candidates: SourceCandidate[]): MonitorEventCandidate[] {
  const seen = new Set<string>();
  const normalized: MonitorEventCandidate[] = [];
  for (const candidate of candidates) {
    const fingerprint = crypto
      .createHash("sha256")
      .update(`${candidate.url || ""}|${candidate.title.toLowerCase()}|${candidate.summary.toLowerCase()}`)
      .digest("hex");
    if (seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    normalized.push({ ...candidate, id: fingerprint.slice(0, 16), fingerprint });
  }
  return normalized;
}
