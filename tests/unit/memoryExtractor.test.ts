import { describe, expect, it } from "vitest";
import { extractMemoryCandidates } from "../../src/memory/memoryExtractor.js";

describe("memory extractor heuristic", () => {
  it("extracts software engineering student facts without live API", async () => {
    const previous = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    const memories = await extractMemoryCandidates("我是一个软件工程的学生");
    process.env.ANTHROPIC_API_KEY = previous;
    expect(memories[0]?.category).toBe("user_profile");
    expect(memories[0]?.sensitivity).toBe("low");
  });
});
