import { z } from "zod";
import { claudeDefaults, getAnthropicClient } from "./client.js";

export async function createTextMessage(options: {
  system?: string;
  user: string;
  maxTokens?: number;
  useThinking?: boolean;
  tools?: unknown[];
}): Promise<string> {
  const client = getAnthropicClient();
  const response = await client.messages.create({
    model: claudeDefaults.model,
    max_tokens: options.maxTokens ?? claudeDefaults.maxTokens,
    system: options.system,
    thinking: options.useThinking ? claudeDefaults.thinking : undefined,
    output_config: options.useThinking ? claudeDefaults.outputConfig : undefined,
    tools: options.tools,
    messages: [{ role: "user", content: options.user }],
  } as any);

  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}

export async function createJsonMessage<T>(options: {
  system?: string;
  user: string;
  schema: z.ZodType<T>;
  schemaName?: string;
  maxTokens?: number;
}): Promise<T> {
  const text = await createTextMessage({
    system: `${options.system ?? ""}\nReturn only valid JSON. Do not include markdown fences or prose.`,
    user: options.user,
    maxTokens: options.maxTokens ?? 4_000,
    useThinking: false,
  });
  const parsed = JSON.parse(text);
  return options.schema.parse(parsed);
}
