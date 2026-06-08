import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { config } from "../../config.js";
import { runManagedAgent, setupManagedAgents } from "../../anthropic/managedAgents.js";
import { ManagedRunSchema } from "../../shared/schemas.js";

async function readManagedState(): Promise<unknown> {
  try {
    return JSON.parse(await fs.readFile(path.join(config.paths.dataDir, "managed-agents.json"), "utf8"));
  } catch {
    return { agents: {}, environmentId: undefined };
  }
}

export function managedRoutes(): Router {
  const router = Router();

  router.get("/managed/status", async (_req, res, next) => {
    try {
      res.json({ state: await readManagedState() });
    } catch (error) {
      next(error);
    }
  });

  router.post("/managed/setup", async (_req, res, next) => {
    try {
      res.json({ state: await setupManagedAgents() });
    } catch (error) {
      next(error);
    }
  });

  router.post("/managed/run", async (req, res, next) => {
    try {
      const { agent, message } = ManagedRunSchema.parse(req.body);
      await runManagedAgent(agent, message);
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
