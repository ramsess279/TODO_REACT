import React from 'react';
import TaskImage from './TaskImage';
import TaskContent from './TaskContent';
import TaskFooter from './TaskFooter';

/**
 * Composant TaskCard - Affiche une carte de tâche individuelle
 * Responsabilité principale : Composer les sous-composants pour afficher une tâche complète
 * Séparation des responsabilités :
 * - TaskImage : Gestion de l'affichage de l'image
 * - TaskContent : Gestion du contenu texte (titre, description, audio, assignés)
 * - TaskFooter : Gestion du pied de page (utilisateur, statut, actions)
 */
const TaskCard = ({
  task,
  user,
  userPermissions,
  delegatedTaskIds,
  onEdit,
  onDelete,
  onStatusChange,
  creatingTask,
  updatingTask,
  deletingTask,
  changingStatus
}) => {
  return (
    <div className="group bg-white rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 relative flex flex-col h-[36rem] overflow-hidden cursor-pointer">
      {/* Section image - gérée par TaskImage */}
      <TaskImage task={task} />

      {/* Section contenu - gérée par TaskContent */}
      <TaskContent task={task} user={user} />

      {/* Section footer - gérée par TaskFooter */}
      <TaskFooter
        task={task}
        user={user}
        userPermissions={userPermissions}
        delegatedTaskIds={delegatedTaskIds}
        onEdit={onEdit}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
        updatingTask={updatingTask}
        deletingTask={deletingTask}
        changingStatus={changingStatus}
      />
    </div>
  );
};

export default TaskCard;
