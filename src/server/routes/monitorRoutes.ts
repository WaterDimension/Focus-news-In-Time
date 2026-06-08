import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { config } from "../../config.js";
import { createMonitor, getMonitor, listMonitors } from "../../monitoring/monitorRegistry.js";
import { runMonitor } from "../../monitoring/scheduler.js";
import { CreateMonitorSchema } from "../../shared/schemas.js";
import { eventBus } from "../events.js";

function knowledgeDir(): string {
  return path.resolve(process.env.AGNET_KNOWLEDGE_DIR || config.paths.knowledgeDir);
}

export function monitorRoutes(): Router {
  const router = Router();

  router.get("/monitors", async (_req, res, next) => {
    try {
      res.json({ monitors: await listMonitors() });
    } catch (error) {
      next(error);
    }
  });

  router.post("/monitors", async (req, res, next) => {
    try {
      const monitor = await createMonitor(CreateMonitorSchema.parse(req.body));
      eventBus.publish("monitor.created", monitor);
      res.json({ monitor });
    } catch (error) {
      next(error);
    }
  });

  router.get("/monitors/:id", async (req, res, next) => {
    try {
      const monitor = await getMonitor(req.params.id);
      if (!monitor) return res.status(404).json({ error: "Monitor not found" });
      return res.json({ monitor });
    } catch (error) {
      return next(error);
    }
  });

  router.post("/monitors/:id/run", async (req, res, next) => {
    try {
      eventBus.publish("monitor.started", { id: req.params.id });
      const result = await runMonitor(req.params.id);
      eventBus.publish("monitor.finished", result);
      for (const notification of result.notifications) eventBus.publish("notification.created", notification);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.get("/monitors/:id/digests", async (req, res, next) => {
    try {
      const dir = path.join(knowledgeDir(), "monitors", req.params.id);
      const files = await fs.readdir(dir).catch(() => []);
      res.json({ digests: files.filter((file) => /^\d{4}-\d{2}-\d{2}\.md$/.test(file)).sort().reverse() });
    } catch (error) {
      next(error);
    }
  });

  router.get("/monitors/:id/digests/:date", async (req, res, next) => {
    try {
      const file = path.join(knowledgeDir(), "monitors", req.params.id, `${req.params.date}.md`);
      res.type("text/markdown").send(await fs.readFile(file, "utf8"));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
