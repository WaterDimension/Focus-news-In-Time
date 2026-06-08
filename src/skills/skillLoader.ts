import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";

export interface LoadedSkill {
  name: string;
  content: string;
}

export async function loadSkill(name: string): Promise<LoadedSkill | undefined> {
  const file = path.join(config.paths.knowledgeDir, "skills", name, "SKILL.md");
  try {
    return { name, content: await fs.readFile(file, "utf8") };
  } catch {
    return undefined;
  }
}
