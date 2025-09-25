import { NotificationService } from './NotificationService.js';

/**
 * Service d'automatisation pour les tâches planifiées
 * Responsabilité : Exécuter automatiquement les vérifications d'échéances et mises à jour
 */
export class AutomationService {
  private notificationService: NotificationService;
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    this.notificationService = new NotificationService();
  }

  // Démarrer le service d'automatisation
  startAutomation() {
    console.log('🚀 Démarrage du service d\'automatisation...');

    // Vérifier les échéances toutes les 30 minutes
    this.intervalId = setInterval(async () => {
      try {
        console.log('🔍 Vérification automatique des échéances...');

        // Vérifier les échéances et créer des notifications
        const deadlineNotifications = await this.notificationService.checkDeadlinesAndNotify();
        if (deadlineNotifications.length > 0) {
          console.log(`📢 ${deadlineNotifications.length} notification(s) d'échéance créée(s)`);
        }

        // Mettre à jour automatiquement les tâches expirées
        const updatedTasks = await this.notificationService.updateExpiredTasks();
        if (updatedTasks.length > 0) {
          console.log(`✅ ${updatedTasks.length} tâche(s) expirée(s) mise(s) à jour automatiquement`);
        }

      } catch (error) {
        console.error('❌ Erreur lors de l\'automatisation:', error);
      }
    }, 30 * 60 * 1000); // 30 minutes

    console.log('✅ Service d\'automatisation démarré (vérification toutes les 30 minutes)');
  }

  // Arrêter le service d'automatisation
  stopAutomation() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('🛑 Service d\'automatisation arrêté');
    }
  }

  // Méthode pour exécuter manuellement les vérifications (utile pour les tests)
  async runManualCheck() {
    console.log('🔍 Exécution manuelle des vérifications...');

    try {
      const deadlineNotifications = await this.notificationService.checkDeadlinesAndNotify();
      const updatedTasks = await this.notificationService.updateExpiredTasks();

      return {
        deadlineNotifications: deadlineNotifications.length,
        updatedTasks: updatedTasks.length,
      };
    } catch (error) {
      console.error('❌ Erreur lors de la vérification manuelle:', error);
      throw error;
    }
  }
}

// Instance globale du service
export const automationService = new AutomationService();