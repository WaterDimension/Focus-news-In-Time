import { describe, expect, it } from "vitest";
import { normalizeCandidates } from "../../src/monitoring/eventDetector.js";

describe("event detector", () => {
  it("deduplicates identical monitor candidates", () => {
    const result = normalizeCandidates([
      { title: "A", summary: "same", url: "https://example.com/a" },
      { title: "A", summary: "same", url: "https://example.com/a" },
    ]);
    expect(result).toHaveLength(1);
  });
});
