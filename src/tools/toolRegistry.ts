import { z } from "zod";

export type ToolSafety = "read_only" | "writes_memory" | "external_side_effect";

export interface RegisteredTool<Input = unknown> {
  name: string;
  description: string;
  inputSchema: z.ZodType<Input>;
  safety: ToolSafety;
  execute(input: Input): Promise<string>;
}

const tools = new Map<string, RegisteredTool<any>>();

export function registerTool<T>(tool: RegisteredTool<T>): void {
  tools.set(tool.name, tool);
}

export function listTools(): RegisteredTool[] {
  return [...tools.values()];
}

export function getTool(name: string): RegisteredTool | undefined {
  return tools.get(name);
}

export function toAnthropicTools(): any[] {
  return listTools().map((tool) => ({
    name: tool.name,
    description: tool.description,
    input_schema: zodToJsonSchema(tool.inputSchema),
  }));
}

export async function executeTool(name: string, input: unknown): Promise<{ content: string; isError: boolean }> {
  const tool = getTool(name);
  if (!tool) return { content: `Unknown tool: ${name}`, isError: true };
  try {
    const parsed = tool.inputSchema.parse(input);
    return { content: await tool.execute(parsed), isError: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { content: `Tool ${name} failed: ${message}`, isError: true };
  }
}

function zodToJsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  // Zod's public JSON schema helper availability varies by version. For this MVP,
  // registered tools provide simple object schemas and we expose a permissive schema
  // while enforcing exact validation locally with Zod before execution.
  if (schema instanceof z.ZodObject) {
    return { type: "object", additionalProperties: true };
  }
  return { type: "object", additionalProperties: true };
}
