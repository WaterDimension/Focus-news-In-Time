import { Router } from "express";
import { runChat, runPlannedTask, runReact } from "../../agents/orchestrator.js";
import { ChatRequestSchema } from "../../shared/schemas.js";

export function chatRoutes(): Router {
  const router = Router();

  router.post("/chat", async (req, res, next) => {
    try {
      const { message } = ChatRequestSchema.parse(req.body);
      res.json({ result: await runChat(message) });
    } catch (error) {
      next(error);
    }
  });

  router.post("/react", async (req, res, next) => {
    try {
      const { message } = ChatRequestSchema.parse(req.body);
      res.json({ result: await runReact(message) });
    } catch (error) {
      next(error);
    }
  });

  router.post("/plan", async (req, res, next) => {
    try {
      const { message } = ChatRequestSchema.parse(req.body);
      res.json({ result: await runPlannedTask(message) });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
