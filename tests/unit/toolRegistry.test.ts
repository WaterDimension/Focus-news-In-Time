import { describe, expect, it } from "vitest";
import { z } from "zod";
import { executeTool, registerTool } from "../../src/tools/toolRegistry.js";

describe("tool registry", () => {
  it("validates tool input and executes registered tools", async () => {
    registerTool({
      name: "unit_test_add",
      description: "Add two numbers when arithmetic is requested.",
      inputSchema: z.object({ a: z.number(), b: z.number() }),
      safety: "read_only",
      async execute(input) {
        return String(input.a + input.b);
      },
    });

    await expect(executeTool("unit_test_add", { a: 1, b: 2 })).resolves.toEqual({ content: "3", isError: false });
    const invalid = await executeTool("unit_test_add", { a: "1", b: 2 });
    expect(invalid.isError).toBe(true);
  });
});
