import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { config } from "../config.js";
import { logger } from "../logger.js";
import { eventBus, type ServerEvent } from "./events.js";
import { chatRoutes } from "./routes/chatRoutes.js";
import { memoryRoutes } from "./routes/memoryRoutes.js";
import { monitorRoutes } from "./routes/monitorRoutes.js";
import { notificationRoutes } from "./routes/notificationRoutes.js";
import { managedRoutes } from "./routes/managedRoutes.js";
import { mcpRoutes } from "./routes/mcpRoutes.js";
import { skillRoutes } from "./routes/skillRoutes.js";

export function createServer() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      anthropicConfigured: Boolean(config.anthropic.apiKey || process.env.ANTHROPIC_API_KEY),
      smtpConfigured: Boolean(config.smtp.host && config.smtp.user && config.smtp.pass),
      knowledgeDir: config.paths.knowledgeDir,
      dataDir: config.paths.dataDir,
    });
  });

  app.get("/api/events", (req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    const send = (event: ServerEvent) => res.write(`data: ${JSON.stringify(event)}\n\n`);
    eventBus.on("event", send);
    req.on("close", () => eventBus.off("event", send));
  });

  const api = express.Router();
  api.use(chatRoutes());
  api.use(memoryRoutes());
  api.use(monitorRoutes());
  api.use(notificationRoutes());
  api.use(managedRoutes());
  api.use(mcpRoutes());
  api.use(skillRoutes());
  app.use("/api", api);

  const webDist = path.resolve("web", "dist");
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/.*/, (_req, res) => res.sendFile(path.join(webDist, "index.html")));
  }

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = error instanceof Error ? error.message : String(error);
    logger.error("API request failed", error);
    res.status(400).json({ error: message });
  });

  return app;
}

export async function startServer(port = 3000): Promise<void> {
  const app = createServer();
  app.listen(port, () => logger.info(`Agnet server listening on http://localhost:${port}`));
}
