import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import type { MemoryCandidate } from "./memoryPolicy.js";
import { redactSecrets } from "./piiRedaction.js";

export interface StoredMemory {
  file: string;
  content: string;
}

function knowledgeDir(): string {
  return path.resolve(process.env.AGNET_KNOWLEDGE_DIR || config.paths.knowledgeDir);
}

function userDir(userId = config.user.id): string {
  return path.join(knowledgeDir(), "users", userId);
}

function fileForCategory(category: MemoryCandidate["category"]): string {
  if (category === "preference") return "preferences.md";
  if (category === "project_context") return "project-context.md";
  return "profile.md";
}

export async function ensureMemoryFiles(userId = config.user.id): Promise<void> {
  const dir = userDir(userId);
  await fs.mkdir(dir, { recursive: true });
  for (const file of ["profile.md", "preferences.md", "facts.md", "project-context.md"]) {
    const fullPath = path.join(dir, file);
    try {
      await fs.access(fullPath);
    } catch {
      await fs.writeFile(fullPath, `# ${file.replace(/\.md$/, "")}\n\n`, "utf8");
    }
  }
}

export async function storeMemory(candidate: MemoryCandidate, source: string, userId = config.user.id): Promise<string> {
  await ensureMemoryFiles(userId);
  const target = path.join(userDir(userId), fileForCategory(candidate.category));
  const now = new Date().toISOString().slice(0, 10);
  const safeText = redactSecrets(candidate.text);
  const block = `\n---\ntype: ${candidate.category}\nconfidence: ${candidate.confidence}\nfirst_seen: ${now}\nlast_confirmed: ${now}\nsource: ${source}\nsensitivity: ${candidate.sensitivity}\n---\n\n${safeText}\n\n**How to apply:** ${candidate.howToApply || "Use only when relevant; do not over-mention."}\n`;
  await fs.appendFile(target, block, "utf8");
  return target;
}

export async function listMemoryFiles(userId = config.user.id): Promise<StoredMemory[]> {
  await ensureMemoryFiles(userId);
  const dir = userDir(userId);
  const files = await fs.readdir(dir);
  const markdown = files.filter((file) => file.endsWith(".md"));
  return Promise.all(markdown.map(async (file) => ({ file: path.join(dir, file), content: await fs.readFile(path.join(dir, file), "utf8") })));
}

export async function forgetMemory(query: string, userId = config.user.id): Promise<number> {
  const files = await listMemoryFiles(userId);
  let changed = 0;
  for (const file of files) {
    const blocks = file.content.split(/\n---\n/);
    const kept = blocks.filter((block, index) => index === 0 || !block.toLowerCase().includes(query.toLowerCase()));
    if (kept.length !== blocks.length) {
      changed += blocks.length - kept.length;
      await fs.writeFile(file.file, kept.join("\n---\n"), "utf8");
    }
  }
  return changed;
}
