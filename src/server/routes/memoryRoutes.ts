import { Router } from "express";
import { forgetMemory, listMemoryFiles } from "../../memory/markdownMemory.js";
import { searchMemories } from "../../memory/memorySearch.js";
import { ForgetMemorySchema } from "../../shared/schemas.js";

export function memoryRoutes(): Router {
  const router = Router();

  router.get("/memory/files", async (_req, res, next) => {
    try {
      res.json({ files: await listMemoryFiles() });
    } catch (error) {
      next(error);
    }
  });

  router.get("/memory/search", async (req, res, next) => {
    try {
      const query = String(req.query.q ?? "");
      res.json({ results: await searchMemories(query) });
    } catch (error) {
      next(error);
    }
  });

  router.post("/memory/forget", async (req, res, next) => {
    try {
      const { query } = ForgetMemorySchema.parse(req.body);
      res.json({ removed: await forgetMemory(query) });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
