import { Router } from "express";
import { listConfiguredMcpServers, listMcpTools } from "../../mcp/mcpAdapter.js";

export function mcpRoutes(): Router {
  const router = Router();

  router.get("/mcp/servers", async (_req, res, next) => {
    try {
      res.json({ servers: await listConfiguredMcpServers() });
    } catch (error) {
      next(error);
    }
  });

  router.get("/mcp/tools", async (_req, res, next) => {
    try {
      res.json({ tools: await listMcpTools() });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
