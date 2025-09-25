import { Request, Response } from "express";
import { NotificationService } from "../services/NotificationService.js";

/**
 * Contrôleur pour la gestion des notifications
 * Responsabilité : Gestion des requêtes HTTP pour les notifications
 */
export class NotificationController {
  private static notificationService = new NotificationService();

  static async getUnread(req: Request, res: Response) {
    try {
      const user = req.user as any;
      const notifications = await NotificationController.notificationService.getUnreadForUser(user.id);
      res.status(200).json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const user = req.user as any;
      const notifications = await NotificationController.notificationService.getAllForUser(user.id);
      res.status(200).json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async markAsRead(req: Request, res: Response) {
    try {
      const user = req.user as any;
      const { id } = req.params;
      await NotificationController.notificationService.markAsRead(Number(id), user.id);
      res.status(200).json({ message: "Notification marquée comme lue" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async markAllAsRead(req: Request, res: Response) {
    try {
      const user = req.user as any;
      await NotificationController.notificationService.markAllAsRead(user.id);
      res.status(200).json({ message: "Toutes les notifications marquées comme lues" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}