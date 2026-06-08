import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { loadSkill, type LoadedSkill } from "./skillLoader.js";

export { loadSkill };

export interface SkillSummary {
  name: string;
  description?: string;
  triggers: string[];
  content?: string;
}

const fallbackSkillTriggers: Array<{ name: string; patterns: RegExp[] }> = [
  { name: "personal-memory", patterns: [/记忆|记得|remember|preference|偏好|忘记|forget/i] },
  { name: "global-monitoring", patterns: [/关注|监控|monitor|热点|动态|世界杯|孙宇晨|event|person/i] },
  { name: "research-synthesis", patterns: [/研究|检索|搜索|source|citation|引用|总结|report/i] },
];

function skillsDir(): string {
  return path.join(path.resolve(process.env.AGNET_KNOWLEDGE_DIR || config.paths.knowledgeDir), "skills");
}

function parseFrontmatter(content: string): { metadata: Record<string, unknown>; body: string } {
  if (!content.startsWith("---\n")) return { metadata: {}, body: content };
  const end = content.indexOf("\n---\n", 4);
  if (end === -1) return { metadata: {}, body: content };
  const raw = content.slice(4, end);
  const metadata: Record<string, unknown> = {};
  let currentListKey: string | undefined;
  for (const line of raw.split("\n")) {
    const listMatch = line.match(/^\s*-\s*(.+)$/);
    if (listMatch && currentListKey) {
      const current = Array.isArray(metadata[currentListKey]) ? metadata[currentListKey] as string[] : [];
      current.push(listMatch[1].trim());
      metadata[currentListKey] = current;
      continue;
    }
    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!keyMatch) continue;
    const [, key, value] = keyMatch;
    if (value.trim() === "") {
      currentListKey = key;
      metadata[key] = [];
    } else {
      currentListKey = undefined;
      metadata[key] = value.trim();
    }
  }
  return { metadata, body: content.slice(end + 5) };
}

export async function listSkills(): Promise<SkillSummary[]> {
  try {
    const entries = await fs.readdir(skillsDir(), { withFileTypes: true });
    const skills = await Promise.all(entries.filter((entry) => entry.isDirectory()).map(async (entry) => {
      const loaded = await loadSkill(entry.name);
      const content = loaded?.content ?? "";
      const { metadata } = parseFrontmatter(content);
      return {
        name: String(metadata.name || entry.name),
        description: typeof metadata.description === "string" ? metadata.description : undefined,
        triggers: Array.isArray(metadata.triggers) ? metadata.triggers.map(String) : [],
        content,
      } satisfies SkillSummary;
    }));
    return skills;
  } catch {
    return [];
  }
}

export async function loadRelevantSkills(input: string): Promise<LoadedSkill[]> {
  const summaries = await listSkills();
  const metadataMatches = summaries
    .filter((skill) => skill.triggers.some((trigger) => input.toLowerCase().includes(trigger.toLowerCase())))
    .map((skill) => skill.name);
  const fallbackMatches = fallbackSkillTriggers
    .filter((entry) => entry.patterns.some((pattern) => pattern.test(input)))
    .map((entry) => entry.name);
  const names = [...new Set([...metadataMatches, ...fallbackMatches])];
  const loaded = await Promise.all(names.map(loadSkill));
  return loaded.filter((skill): skill is LoadedSkill => Boolean(skill));
}
