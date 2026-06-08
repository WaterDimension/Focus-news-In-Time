import { BASE_SYSTEM_PROMPT } from "./prompts.js";
import { searchMemories } from "../memory/memorySearch.js";
import { loadRelevantSkills } from "../skills/skillRegistry.js";

export async function buildAgentContext(userInput: string): Promise<string> {
  const memories = await searchMemories(userInput);
  const skills = await loadRelevantSkills(userInput);
  const memoryBlock = memories.length
    ? `\nRelevant memory:\n${memories.map((memory) => `- ${memory}`).join("\n")}`
    : "";
  const skillBlock = skills.length
    ? `\nLoaded skills:\n${skills.map((skill) => `\n<skill name=\"${skill.name}\">\n${skill.content}\n</skill>`).join("\n")}`
    : "";
  return `${BASE_SYSTEM_PROMPT}${memoryBlock}${skillBlock}`;
}
