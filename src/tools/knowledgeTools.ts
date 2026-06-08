import { z } from "zod";
import { registerTool } from "./toolRegistry.js";
import { searchMemories } from "../memory/memorySearch.js";
import { forgetMemory } from "../memory/markdownMemory.js";

export function registerKnowledgeTools(): void {
  registerTool({
    name: "search_knowledge_base",
    description: "Search saved user/project memory. Call this before answering questions that may depend on the user's background, preferences, prior statements, saved project context, or historical monitor events.",
    inputSchema: z.object({ query: z.string() }),
    safety: "read_only",
    async execute(input) {
      const results = await searchMemories(input.query, 8);
      return results.length ? results.join("\n") : "No matching memories found.";
    },
  });

  registerTool({
    name: "forget_memory",
    description: "Delete saved memories matching a user-provided query. Call this only when the user explicitly asks to forget or delete saved memory.",
    inputSchema: z.object({ query: z.string() }),
    safety: "writes_memory",
    async execute(input) {
      const removed = await forgetMemory(input.query);
      return `Removed ${removed} matching memory block(s).`;
    },
  });
}
