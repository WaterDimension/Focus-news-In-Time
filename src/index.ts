#!/usr/bin/env node
import { Command } from "commander";
import { runChat, runPlannedTask, runReact } from "./agents/orchestrator.js";
import { listMemoryFiles, forgetMemory } from "./memory/markdownMemory.js";
import { createMonitor, listMonitors } from "./monitoring/monitorRegistry.js";
import { runMonitor, startMonitorDaemon } from "./monitoring/scheduler.js";
import { listMcpTools } from "./mcp/mcpAdapter.js";
import { runManagedAgent, setupManagedAgents } from "./anthropic/managedAgents.js";
import { startServer } from "./server/server.js";
import { isEmailConfigured, sendEmail } from "./notifications/emailNotifier.js";

const program = new Command();

program.name("agnet").description("Claude-powered CLI agent with memory, monitoring, MCP, skills, and Managed Agents support.").version("0.1.0");

program.command("serve")
  .option("--port <port>", "HTTP server port", (value) => Number(value), 3000)
  .description("Start the Agnet API server and serve the built frontend when available.")
  .action(async (options) => {
    await startServer(options.port);
  });

program.command("chat")
  .argument("<message>")
  .description("Chat with Agnet and update/retrieve markdown memory when relevant.")
  .action(async (message: string) => {
    console.log(await runChat(message));
  });

program.command("react")
  .argument("<message>")
  .description("Run a ReAct tool-use task.")
  .action(async (message: string) => {
    console.log(await runReact(message));
  });

program.command("plan")
  .argument("<message>")
  .description("Run a Plan-and-Execute task.")
  .action(async (message: string) => {
    console.log(await runPlannedTask(message));
  });

const memory = program.command("memory").description("Inspect or edit markdown memory.");
memory.command("list").action(async () => {
  const files = await listMemoryFiles();
  for (const file of files) {
    console.log(`\n## ${file.file}\n${file.content}`);
  }
});
memory.command("forget").argument("<query>").action(async (query: string) => {
  const removed = await forgetMemory(query);
  console.log(`Removed ${removed} matching memory block(s).`);
});

const email = program.command("email").description("Email notification utilities.");
email.command("test")
  .requiredOption("--to <email>", "Recipient email address")
  .option("--subject <subject>", "Email subject", "Agnet SMTP test")
  .option("--text <text>", "Email plain-text body")
  .description("Send a test email to verify SMTP configuration.")
  .action(async (options) => {
    if (!isEmailConfigured()) {
      throw new Error("SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and EMAIL_FROM in .env.");
    }
    const text = options.text ?? [
      "Agnet SMTP test email.",
      "",
      "If you received this message, your SMTP configuration is working.",
      `Sent at: ${new Date().toISOString()}`,
    ].join("\n");
    await sendEmail({ to: options.to, subject: options.subject, text });
    console.log(`Test email sent to ${options.to}.`);
  });

const monitor = program.command("monitor").description("Create and run monitors.");
monitor.command("create")
  .requiredOption("--type <type>", "person | event | topic | keyword")
  .requiredOption("--query <query>", "Person, event, topic, or keyword to monitor")
  .option("--level <level>", "ordinary = page/in-app only, special = page + email for important events", "ordinary")
  .option("--email <email>", "Email recipient for special follows")
  .option("--interval <minutes>", "Daemon interval in minutes", (value) => Number(value))
  .option("--threshold <score>", "Importance threshold 0-1", (value) => Number(value))
  .option("--in-app-threshold <score>", "Page/in-app notification threshold 0-1", (value) => Number(value))
  .option("--email-threshold <score>", "Email threshold for special follows 0-1", (value) => Number(value))
  .action(async (options) => {
    const created = await createMonitor({
      type: options.type,
      query: options.query,
      followLevel: options.level,
      email: options.email,
      intervalMinutes: options.interval,
      importanceThreshold: options.threshold,
      inAppThreshold: options.inAppThreshold,
      emailThreshold: options.emailThreshold,
    });
    if (created.followLevel === "special" && !created.email) {
      console.warn("Special follow created without email; page notifications will work, but email will be skipped until an email recipient is configured.");
    }
    console.log(JSON.stringify(created, null, 2));
  });
monitor.command("list").action(async () => console.log(JSON.stringify(await listMonitors(), null, 2)));
monitor.command("run").argument("<id>").action(async (id: string) => {
  const result = await runMonitor(id);
  console.log(JSON.stringify({ digestPath: result.digestPath, events: result.events, notifications: result.notifications }, null, 2));
});
monitor.command("daemon").option("--tick <ms>", "Scheduler tick in milliseconds", (value) => Number(value), 60_000).action((options) => {
  startMonitorDaemon(options.tick);
});

const managed = program.command("managed").description("Managed Agents setup and runtime.");
managed.command("setup").action(async () => console.log(JSON.stringify(await setupManagedAgents(), null, 2)));
managed.command("run").requiredOption("--agent <key>", "global-monitor or research-agent").argument("<message>").action(async (message: string, options) => {
  await runManagedAgent(options.agent, message);
});

const mcp = program.command("mcp").description("MCP configuration helpers.");
mcp.command("list-tools").action(async () => console.log(JSON.stringify(await listMcpTools(), null, 2)));

program.parseAsync().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
