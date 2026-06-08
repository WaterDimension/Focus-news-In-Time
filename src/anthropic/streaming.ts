import type Anthropic from "@anthropic-ai/sdk";
import { claudeDefaults, getAnthropicClient } from "./client.js";

type StreamParams = Parameters<Anthropic["messages"]["stream"]>[0];

export async function streamText(params: Omit<StreamParams, "model" | "max_tokens"> & Partial<Pick<StreamParams, "model" | "max_tokens">>): Promise<string> {
  const client = getAnthropicClient();
  const stream = client.messages.stream({
    model: params.model ?? claudeDefaults.model,
    max_tokens: params.max_tokens ?? claudeDefaults.streamingMaxTokens,
    ...params,
  } as StreamParams);

  stream.on("text", (delta) => process.stdout.write(delta));
  const finalMessage = await stream.finalMessage();
  process.stdout.write("\n");

  return finalMessage.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}
