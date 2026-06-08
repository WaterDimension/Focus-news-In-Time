import { listMemoryFiles } from "./markdownMemory.js";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length >= 2);
}

export async function searchMemories(query: string, limit = 5): Promise<string[]> {
  const terms = new Set(tokenize(query));
  const files = await listMemoryFiles();
  const scored: Array<{ score: number; text: string }> = [];
  for (const file of files) {
    const sections = file.content.split(/\n---\n/).slice(1);
    for (const section of sections) {
      const body = section.replace(/^.*?---\n/s, "").trim();
      if (!body) continue;
      const tokens = tokenize(body);
      const score = tokens.reduce((sum, token) => sum + (terms.has(token) ? 1 : 0), 0);
      if (score > 0 || query.includes("记得") || query.toLowerCase().includes("remember")) {
        scored.push({ score, text: body.split("\n")[0] });
      }
    }
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((item) => item.text);
}
