import type Anthropic from "@anthropic-ai/sdk";
import { claudeDefaults, getAnthropicClient } from "../anthropic/client.js";
import { buildAgentContext } from "./contextBuilder.js";
import { executeTool, toAnthropicTools } from "../tools/toolRegistry.js";
import { registerKnowledgeTools } from "../tools/knowledgeTools.js";
import { registerMonitorTools } from "../tools/monitorTools.js";
import { registerEmailTool } from "../tools/emailTool.js";
import { anthropicWebTools } from "../tools/webTools.js";

let toolsRegistered = false;
function ensureTools(): void {
  if (toolsRegistered) return;
  registerKnowledgeTools();
  registerMonitorTools();
  registerEmailTool();
  toolsRegistered = true;
}

export async function runReactLoop(userInput: string, maxIterations = 8): Promise<string> {
  ensureTools();
  const client = getAnthropicClient();
  const system = await buildAgentContext(userInput);
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: userInput }];
  const tools = [...toAnthropicTools(), ...anthropicWebTools()];

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    const response = await client.messages.create({
      model: claudeDefaults.model,
      max_tokens: claudeDefaults.maxTokens,
      system,
      thinking: claudeDefaults.thinking,
      output_config: claudeDefaults.outputConfig,
      tools,
      messages,
    } as any);

    messages.push({ role: "assistant", content: response.content } as any);

    if (response.stop_reason === "end_turn") {
      return response.content.filter((block) => block.type === "text").map((block) => block.text).join("\n");
    }

    if (response.stop_reason === "pause_turn") continue;

    const toolUseBlocks = response.content.filter((block): block is any => block.type === "tool_use");
    if (toolUseBlocks.length === 0) {
      return response.content.filter((block) => block.type === "text").map((block) => block.text).join("\n");
    }

    const results = [];
    for (const block of toolUseBlocks) {
      const result = await executeTool(block.name, block.input);
      results.push({ type: "tool_result", tool_use_id: block.id, content: result.content, is_error: result.isError });
    }
    messages.push({ role: "user", content: results } as any);
  }

  return "Reached the ReAct iteration limit before completing the task.";
}
