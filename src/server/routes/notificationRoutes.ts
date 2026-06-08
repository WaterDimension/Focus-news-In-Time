import { Router } from "express";
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../../notifications/notificationRouter.js";

export function notificationRoutes(): Router {
  const router = Router();

  router.get("/notifications", async (req, res, next) => {
    try {
      res.json({ notifications: await listNotifications({ unreadOnly: req.query.unread === "true" }) });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/notifications/read-all", async (_req, res, next) => {
    try {
      res.json({ updated: await markAllNotificationsRead() });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/notifications/:id/read", async (req, res, next) => {
    try {
      const notification = await markNotificationRead(req.params.id);
      if (!notification) return res.status(404).json({ error: "Notification not found" });
      return res.json({ notification });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
