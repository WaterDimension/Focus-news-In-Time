import { z } from "zod";

export const MonitorTypeSchema = z.enum(["person", "event", "topic", "keyword"]);
export const FollowLevelSchema = z.enum(["ordinary", "special"]);

export const CreateMonitorSchema = z.object({
  type: MonitorTypeSchema,
  query: z.string().min(1),
  followLevel: FollowLevelSchema.default("ordinary"),
  email: z.string().email().optional(),
  intervalMinutes: z.number().positive().optional(),
  importanceThreshold: z.number().min(0).max(1).optional(),
  inAppThreshold: z.number().min(0).max(1).optional(),
  emailThreshold: z.number().min(0).max(1).optional(),
});

export const ChatRequestSchema = z.object({ message: z.string().min(1) });
export const ForgetMemorySchema = z.object({ query: z.string().min(1) });
export const ManagedRunSchema = z.object({ agent: z.string().min(1), message: z.string().min(1) });
