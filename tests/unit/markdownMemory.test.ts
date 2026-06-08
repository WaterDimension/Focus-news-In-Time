import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { forgetMemory, listMemoryFiles, storeMemory } from "../../src/memory/markdownMemory.js";

function tempKnowledgeDir(): string {
  const dir = path.join(os.tmpdir(), `agnet-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  process.env.AGNET_KNOWLEDGE_DIR = dir;
  return dir;
}

describe("markdown memory", () => {
  it("stores, lists, and forgets a memory block", async () => {
    const dir = tempKnowledgeDir();
    await fs.mkdir(dir, { recursive: true });
    await storeMemory({
      text: "用户是软件工程学生。",
      category: "user_profile",
      confidence: "high",
      sensitivity: "low",
      howToApply: "Use engineering examples when relevant.",
    }, "unit-test");

    const files = await listMemoryFiles();
    expect(files.map((file) => file.content).join("\n")).toContain("软件工程学生");
    const removed = await forgetMemory("软件工程学生");
    expect(removed).toBeGreaterThan(0);
  });
});
