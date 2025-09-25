import { Router } from "express";
import { NotificationController } from "../controllers/NotificationController.js";
import { authMidlleware } from "../middlewares/auth.middlware.js";

const router = Router();

/**
 * Routes pour les notifications
 * Utilise le middleware d'authentification pour toutes les routes
 */
router.use(authMidlleware);

router.get("/unread", NotificationController.getUnread);
router.get("/", NotificationController.getAll);
router.put("/:id/read", NotificationController.markAsRead);
router.put("/mark-all-read", NotificationController.markAllAsRead);

export default router;