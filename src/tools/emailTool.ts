import { z } from "zod";
import { registerTool } from "./toolRegistry.js";
import { sendEmail } from "../notifications/emailNotifier.js";

export function registerEmailTool(): void {
  registerTool({
    name: "send_email_notification",
    description: "Send an email notification. Call this only after a monitor event crosses the user's alert threshold or the user explicitly asks to send an email.",
    inputSchema: z.object({ to: z.string().email(), subject: z.string(), text: z.string() }),
    safety: "external_side_effect",
    async execute(input) {
      await sendEmail(input);
      return "Email sent.";
    },
  });
}
