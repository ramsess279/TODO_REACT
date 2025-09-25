import React from 'react';
import StatusBadge from './ui/StatusBadge';
import LoadingSpinner from './ui/LoadingSpinner';

/**
 * Composant TaskFooter - Affiche le pied de la tâche avec utilisateur et actions
 * Responsabilité : Afficher l'utilisateur créateur et les boutons d'action (éditer, supprimer, changer statut)
 */
const TaskFooter = ({
  task,
  user,
  userPermissions,
  delegatedTaskIds,
  onEdit,
  onDelete,
  onStatusChange,
  updatingTask,
  deletingTask,
  changingStatus
}) => {
  // Vérifier les permissions
  const canEdit = userPermissions.has(task.id);
  const canChangeStatus = userPermissions.has(task.id) || delegatedTaskIds.has(task.id);

  // Gestionnaire de changement de statut
  const handleStatusChange = (e) => {
    onStatusChange(task.id, e.target.value);
  };

  return (
    <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
      <div className="flex items-center space-x-2 text-sm text-gray-500">
        <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <span className="truncate font-medium">{task.user?.fullname || 'Utilisateur'}</span>
      </div>

      <div className="flex items-center space-x-2">
        {canChangeStatus ? (
          <select
            value={task.status}
            onChange={handleStatusChange}
            disabled={changingStatus}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border-0 shadow-sm bg-red-100 text-red-700 border-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="A_FAIRE">À faire</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINEE">Terminé</option>
          </select>
        ) : (
          <StatusBadge status={task.status} size="sm" />
        )}

        {/* Actions buttons */}
        <div className="flex space-x-1">
          {canEdit && (
            <button
              onClick={() => onEdit(task)}
              disabled={updatingTask || deletingTask}
              className="text-gray-400 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Modifier la tâche"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => onDelete(task.id)}
              disabled={updatingTask || deletingTask}
              className="text-gray-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              title="Supprimer la tâche"
            >
              {deletingTask ? (
                <LoadingSpinner size="sm" color="red" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskFooter;