import { describe, expect, it } from "vitest";
import { decideMemory } from "../../src/memory/memoryPolicy.js";

const base = {
  text: "用户是软件工程学生。",
  category: "user_profile" as const,
  confidence: "high" as const,
  sensitivity: "low" as const,
};

describe("memory policy", () => {
  it("stores low-sensitivity durable user profile facts", () => {
    expect(decideMemory(base)).toBe("store");
  });

  it("rejects secrets even if category looks useful", () => {
    expect(decideMemory({ ...base, text: "我的 API key 是 sk-ant-abc123" })).toBe("reject");
  });

  it("asks confirmation for sensitive facts", () => {
    expect(decideMemory({ ...base, category: "sensitive", sensitivity: "high" })).toBe("ask_confirmation");
  });
});
