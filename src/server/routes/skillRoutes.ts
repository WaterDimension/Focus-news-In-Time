import { Router } from "express";
import { listSkills, loadSkill } from "../../skills/skillRegistry.js";

export function skillRoutes(): Router {
  const router = Router();

  router.get("/skills", async (_req, res, next) => {
    try {
      res.json({ skills: await listSkills() });
    } catch (error) {
      next(error);
    }
  });

  router.get("/skills/:name", async (req, res, next) => {
    try {
      const skill = await loadSkill(req.params.name);
      if (!skill) return res.status(404).json({ error: "Skill not found" });
      return res.json({ skill });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
