import React from 'react';
import TaskAssigned from './TaskAssigned';
import TimeRemaining from './TimeRemaining';

/**
 * Composant TaskContent - Affiche le contenu principal de la tâche
 * Responsabilité : Afficher le titre, la description, l'audio et les assignés
 */
const TaskContent = ({ task, user }) => {
  return (
    <div className="flex-1 p-5 flex flex-col">
      {/* Header avec titre et badge déléguée */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-900 leading-tight flex-1 pr-2">{task.libelle}</h3>
          {task.permission && task.permission.length > 0 && task.userId !== user?.id && (
            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium border border-blue-200">
              Déléguée
            </span>
          )}
        </div>
      </div>

      {/* Description - espace limité */}
      <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">{task.description}</p>

      {/* Audio - placé au-dessus des dates */}
      {task.audio ? (
        <div className="mb-6">
          <audio controls className="w-full h-8" src={`http://localhost:3010${task.audio}`} />
        </div>
      ) : (
        <p className="text-gray-400 text-sm mb-6 line-clamp-2 leading-relaxed italic">
          Aucun enregistrement audio...
        </p>
      )}

      {/* Dates */}
      {(task.startDate || task.endDate) ? (
        <div className="mb-2 text-sm text-gray-600">
          {task.startDate && (
            <p>Début: {new Date(task.startDate).toLocaleString('fr-FR')}</p>
          )}
          {task.endDate && (
            <p>Fin: {new Date(task.endDate).toLocaleString('fr-FR')}</p>
          )}
        </div>
      ) : (
        <p className="text-gray-400 text-sm mb-2 line-clamp-2 leading-relaxed italic">
          Aucune date définie...
        </p>
      )}

      {/* Temps restant */}
      <div className="mb-8">
        <TimeRemaining
          endDate={task.endDate}
          startDate={task.startDate}
          status={task.status}
        />
      </div>

      {/* Assignés */}
      <div className="mb-2">
        <TaskAssigned task={task} />
      </div>

      {/* Espace avant la fin de la carte */}
      <div className="flex-1"></div>
    </div>
  );
};

export default TaskContent;