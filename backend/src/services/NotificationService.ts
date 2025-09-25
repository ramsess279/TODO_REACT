import { NotificationRepository } from "../repositories/Notification.repository.js";

/**
 * Service pour la gestion des notifications
 * Responsabilité : Logique métier pour les notifications
 */
export class NotificationService {
  private notificationRepository: NotificationRepository;

  constructor() {
    this.notificationRepository = new NotificationRepository();
  }

  async createNotification(message: string, userId: number, taskId: number): Promise<any> {
    return this.notificationRepository.create({ message, userId, taskId });
  }

  async getUnreadForUser(userId: number): Promise<any[]> {
    return this.notificationRepository.getUnreadForUser(userId);
  }

  async markAsRead(id: number, userId: number): Promise<any> {
    return this.notificationRepository.markAsRead(id, userId);
  }

  async markAllAsRead(userId: number): Promise<any> {
    return this.notificationRepository.markAllAsRead(userId);
  }

  async getAllForUser(userId: number): Promise<any[]> {
    return this.notificationRepository.getAllForUser(userId);
  }

  // Nouvelle méthode pour vérifier les échéances et créer des notifications
  async checkDeadlinesAndNotify(): Promise<any[]> {
    const now = new Date();
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

    // Trouver les tâches qui arrivent à échéance dans les prochaines 24h
    const upcomingTasks = await this.notificationRepository.getTasksWithUpcomingDeadlines(now, oneDayFromNow);

    const notifications = [];

    for (const task of upcomingTasks) {
      const endDate = new Date(task.endDate);
      const timeDiff = endDate.getTime() - now.getTime();
      const hoursLeft = timeDiff / (1000 * 60 * 60);

      // Créer des notifications pour le propriétaire
      if (hoursLeft <= 24 && hoursLeft > 1) {
        // Vérifier si une notification similaire n'existe pas déjà aujourd'hui
        const existingNotification = await this.notificationRepository.findExistingDeadlineNotification(
          task.userId,
          task.id,
          'échéance dans',
          new Date(now.getTime() - 24 * 60 * 60 * 1000)
        );

        if (!existingNotification) {
          const notification = await this.createNotification(
            `⚠️ La tâche "${task.libelle}" arrive à échéance dans ${Math.ceil(hoursLeft)} heure(s)`,
            task.userId,
            task.id
          );
          notifications.push(notification);
        }
      } else if (hoursLeft <= 1) {
        // Notification urgente
        const existingNotification = await this.notificationRepository.findExistingDeadlineNotification(
          task.userId,
          task.id,
          'dans moins d\'une heure',
          new Date(now.getTime() - 60 * 60 * 1000)
        );

        if (!existingNotification) {
          const notification = await this.createNotification(
            `🚨 URGENT: La tâche "${task.libelle}" arrive à échéance dans moins d'une heure !`,
            task.userId,
            task.id
          );
          notifications.push(notification);
        }
      }

      // Créer des notifications pour les utilisateurs délégués
      for (const perm of task.permission || []) {
        if (hoursLeft <= 24 && hoursLeft > 1) {
          const existingNotification = await this.notificationRepository.findExistingDeadlineNotification(
            perm.userId,
            task.id,
            'échéance dans',
            new Date(now.getTime() - 24 * 60 * 60 * 1000)
          );

          if (!existingNotification) {
            const notification = await this.createNotification(
              `⚠️ La tâche déléguée "${task.libelle}" arrive à échéance dans ${Math.ceil(hoursLeft)} heure(s)`,
              perm.userId,
              task.id
            );
            notifications.push(notification);
          }
        } else if (hoursLeft <= 1) {
          const existingNotification = await this.notificationRepository.findExistingDeadlineNotification(
            perm.userId,
            task.id,
            'dans moins d\'une heure',
            new Date(now.getTime() - 60 * 60 * 1000)
          );

          if (!existingNotification) {
            const notification = await this.createNotification(
              `🚨 URGENT: La tâche déléguée "${task.libelle}" arrive à échéance dans moins d'une heure !`,
              perm.userId,
              task.id
            );
            notifications.push(notification);
          }
        }
      }
    }

    return notifications;
  }

  // Nouvelle méthode pour mettre à jour automatiquement le statut des tâches expirées
  async updateExpiredTasks(): Promise<any[]> {
    const now = new Date();

    const expiredTasks = await this.notificationRepository.getExpiredTasks(now);

    const updatedTasks = [];

    for (const task of expiredTasks) {
      // Mettre à jour le statut à TERMINEE automatiquement
      const updatedTask = await this.notificationRepository.updateTaskStatus(task.id, 'TERMINEE');
      updatedTasks.push(updatedTask);

      // Créer des notifications pour informer de l'expiration automatique
      await this.createNotification(
        `⏰ La tâche "${task.libelle}" a été automatiquement marquée comme terminée (échéance dépassée)`,
        task.userId,
        task.id
      );

      // Notifications pour les délégués
      for (const perm of updatedTask.permission || []) {
        await this.createNotification(
          `⏰ La tâche déléguée "${task.libelle}" a été automatiquement marquée comme terminée (échéance dépassée)`,
          perm.userId,
          task.id
        );
      }
    }

    return updatedTasks;
  }
}