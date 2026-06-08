import { z } from "zod";
import { registerTool } from "./toolRegistry.js";
import { createMonitor, listMonitors } from "../monitoring/monitorRegistry.js";
import { runMonitor } from "../monitoring/scheduler.js";

export function registerMonitorTools(): void {
  registerTool({
    name: "create_monitor",
    description: "Create a recurring monitor. Call this when the user asks to follow a person, event, topic, keyword, public figure, market, sports tournament, or ongoing global dynamic over time. Use followLevel=ordinary for normal follows that should only create page/in-app notifications. Use followLevel=special when the user explicitly asks for special attention or email alerts; special follows create in-app notifications and may send email for important events.",
    inputSchema: z.object({
      type: z.enum(["person", "event", "topic", "keyword"]),
      query: z.string(),
      followLevel: z.enum(["ordinary", "special"]).optional(),
      email: z.string().email().optional(),
      intervalMinutes: z.number().optional(),
      importanceThreshold: z.number().min(0).max(1).optional(),
      inAppThreshold: z.number().min(0).max(1).optional(),
      emailThreshold: z.number().min(0).max(1).optional(),
    }),
    safety: "writes_memory",
    async execute(input) {
      const monitor = await createMonitor(input);
      return JSON.stringify(monitor, null, 2);
    },
  });

  registerTool({
    name: "run_monitor_now",
    description: "Run an existing monitor immediately. Call this when the user asks to check current progress or run a monitor now.",
    inputSchema: z.object({ monitorId: z.string() }),
    safety: "read_only",
    async execute(input) {
      const result = await runMonitor(input.monitorId);
      return JSON.stringify({ digestPath: result.digestPath, events: result.events.length, notifications: result.notifications }, null, 2);
    },
  });

  registerTool({
    name: "list_monitors",
    description: "List configured monitors. Call this when the user asks what people, topics, or events are being followed.",
    inputSchema: z.object({}),
    safety: "read_only",
    async execute() {
      return JSON.stringify(await listMonitors(), null, 2);
    },
  });
}
