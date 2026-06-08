import { createTextMessage } from "../anthropic/messages.js";
import { buildAgentContext } from "./contextBuilder.js";
import { runPlanAndExecute } from "./planAndExecute.js";
import { runReactLoop } from "./reactLoop.js";
import { extractAndStoreMemories } from "../memory/memoryExtractor.js";

export async function runChat(userInput: string): Promise<string> {
  await extractAndStoreMemories(userInput, "cli-chat");
  const system = await buildAgentContext(userInput);
  return createTextMessage({ system, user: userInput, useThinking: true });
}

export async function runReact(userInput: string): Promise<string> {
  await extractAndStoreMemories(userInput, "cli-react");
  return runReactLoop(userInput);
}

export async function runPlannedTask(userInput: string): Promise<string> {
  await extractAndStoreMemories(userInput, "cli-plan");
  return runPlanAndExecute(userInput);
}
