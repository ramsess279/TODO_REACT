import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Repository pour la gestion des notifications
 * Responsabilité : Interactions directes avec la base de données pour les notifications
 */
export class NotificationRepository {
  async create(data: { message: string; userId: number; taskId: number }): Promise<any> {
    return prisma.notification.create({ data });
  }

  async getUnreadForUser(userId: number): Promise<any[]> {
    return prisma.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { date: 'desc' }
    });
  }

  async markAsRead(id: number, userId: number): Promise<any> {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true }
    });
  }

  async markAllAsRead(userId: number): Promise<any> {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true }
    });
  }

  async getAllForUser(userId: number): Promise<any[]> {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      include: { task: true }
    });
  }

  // Nouvelle méthode pour récupérer les tâches avec échéances proches
  async getTasksWithUpcomingDeadlines(now: Date, oneDayFromNow: Date): Promise<any[]> {
    return prisma.tache.findMany({
      where: {
        endDate: {
          gte: now,
          lte: oneDayFromNow,
        },
        status: {
          not: 'TERMINEE',
        },
      },
      include: {
        user: true,
        permission: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  // Nouvelle méthode pour vérifier les notifications d'échéance existantes
  async findExistingDeadlineNotification(userId: number, taskId: number, messageContains: string, sinceDate: Date): Promise<any> {
    return prisma.notification.findFirst({
      where: {
        userId,
        taskId,
        message: {
          contains: messageContains,
        },
        date: {
          gte: sinceDate,
        },
      },
    });
  }

  // Nouvelle méthode pour récupérer les tâches expirées
  async getExpiredTasks(now: Date): Promise<any[]> {
    return prisma.tache.findMany({
      where: {
        endDate: {
          lt: now,
        },
        status: {
          not: 'TERMINEE',
        },
      },
      include: {
        user: true,
        permission: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  // Nouvelle méthode pour mettre à jour le statut d'une tâche
  async updateTaskStatus(taskId: number, status: string): Promise<any> {
    return prisma.tache.update({
      where: { id: taskId },
      data: { status },
      include: {
        user: true,
        permission: {
          include: {
            user: true,
          },
        },
      },
    });
  }
}