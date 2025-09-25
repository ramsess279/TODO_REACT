
import  { TaskRepository } from "../repositories/Task.repository.js";
import  { type Tache} from "@prisma/client";
import { HistoriqueService } from "./HistoryService.js";
import { NotificationService } from "./NotificationService.js";

export class TaskService {

     private taskRepository:TaskRepository
      private historiqueservice : HistoriqueService
      private notificationService: NotificationService
     constructor(){
         this.taskRepository = new TaskRepository()
         this.historiqueservice = new HistoriqueService()
         this.notificationService = new NotificationService()
     }


    async getAll(skip: number = 0, take: number = 10): Promise<{ tasks: Tache[], total: number }>
    {
        const tasks = await this.taskRepository.getAll(skip, take);
        const total = await this.taskRepository.getTotalCount();
        return { tasks, total };
    }

    async getAllForUser(userId: number, skip: number = 0, take: number = 10): Promise<{ tasks: Tache[], total: number }>
    {
        const tasks = await this.taskRepository.getAllForUser(userId, skip, take);
        const total = await this.taskRepository.getTotalCountForUser(userId);
        return { tasks, total };
    }
        
    async getById(id: number): Promise<Tache | null>
    {
        return this.taskRepository.getById(id)
    }
    async create(data: Omit<Tache, "id">): Promise<Tache>
    {
        const task =  await this.taskRepository.create(data)

        const logdata = {
            action:'creation',
            userId: data.userId,
            tacheId: task.id
        }
        await this.historiqueservice.logAction(logdata)

        return task
    }

    async update(id: number,userId:number, data: Partial<Tache>): Promise<Tache>
     {
         const task = await this.taskRepository.getById(id)

         if (!task) throw new Error("Tache non trouve");

         if (task.userId !== userId && !(await this.taskRepository.hasPermission(userId, id))) throw new Error("Non autorisé");

         // Vérifier si le statut change
         const statusChanged = data.status && data.status !== task.status;

         const logdata = {
             action:'modification',
             userId,
             tacheId:task.id
         }
          await this.historiqueservice.logAction(logdata)

         const updatedTask = await this.taskRepository.update(id,data);

         // Envoyer des notifications si le statut a changé
         if (statusChanged) {
           await this.sendStatusChangeNotifications(updatedTask, userId);
         }

         return updatedTask;


     }
        async delete(id: number,userId:number): Promise<void>
        {
            const task = await this.taskRepository.getById(id)

            if (!task)  throw new Error("Tache non trouve");

            if (task.userId !== userId && !(await this.taskRepository.hasPermission(userId, id))) throw new Error("Non autorisé");

            await this.taskRepository.delete(id)

            const logdata = {
             action:'supprimer',
             userId
             }

             await this.historiqueservice.logAction(logdata)
        }


    async delegateTask(userId: number, taskId: number, delegateUserId: number): Promise<void>
    {
        const task = await this.taskRepository.getById(taskId);
        if (!task) throw new Error("Tâche introuvable");

        if (task.userId !== userId) throw new Error("Non autorisé");

        // Ajouter une permission pour déléguer la tâche
        await this.taskRepository.addDelegate(taskId, delegateUserId);
const logdata = {
    action: 'delegation',
    userId,
    tacheId: taskId
};
await this.historiqueservice.logAction(logdata);
}

async getAssignees(taskId: number): Promise<any[]> {
return this.taskRepository.getAssignees(taskId);
}

async removeAssignee(userId: number, taskId: number, assigneeId: number): Promise<void> {
const task = await this.taskRepository.getById(taskId);
if (!task) throw new Error("Tâche introuvable");

if (task.userId !== userId) throw new Error("Non autorisé");

await this.taskRepository.removeAssignee(taskId, assigneeId);

const logdata = {
  action: 'suppression_delegation',
  userId,
  tacheId: taskId
};
await this.historiqueservice.logAction(logdata);
}

async getDelegatedTasks(userId: number): Promise<Tache[]> {
return this.taskRepository.getDelegatedTasks(userId);
}
async getStats(): Promise<{ total: number; aFaire: number; enCours: number; terminees: number }> {
  const total = await this.taskRepository.getTotalCount();
  const aFaire = await this.taskRepository.getCountByStatus('A_FAIRE');
  const enCours = await this.taskRepository.getCountByStatus('EN_COURS');
  const terminees = await this.taskRepository.getCountByStatus('TERMINEE');

  return { total, aFaire, enCours, terminees };
}

// Méthode pour envoyer des notifications lors du changement de statut
private async sendStatusChangeNotifications(task: Tache, userId: number): Promise<void> {
  try {
    // Notifier le propriétaire de la tâche si ce n'est pas lui qui a fait le changement
    if (task.userId !== userId) {
      await this.notificationService.createNotification(
        `Le statut de votre tâche "${task.libelle}" a été changé en ${task.status}`,
        task.userId,
        task.id
      );
    }

    // Notifier les utilisateurs assignés
    const assignees = await this.taskRepository.getAssignees(task.id);
    for (const assignee of assignees) {
      if (assignee.userId !== userId) {
        await this.notificationService.createNotification(
          `Le statut de la tâche assignée "${task.libelle}" a été changé en ${task.status}`,
          assignee.userId,
          task.id
        );
      }
    }
  } catch (error) {
    console.error('Erreur lors de l\'envoi des notifications:', error);
  }
}




}
