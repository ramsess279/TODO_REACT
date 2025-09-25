import React from 'react';

/**
 * Composant TaskImage - Affiche l'image de la tâche
 * Responsabilité : Afficher l'image ou un placeholder si aucune image n'est présente
 */
const TaskImage = ({ task }) => {
  return (
    <div className="w-full h-48 overflow-hidden rounded-t-xl bg-gray-100 flex items-center justify-center">
      {task.photo ? (
        <img
          src={`http://localhost:3010${task.photo}`}
          alt="Image de la tâche"
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full">
          <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}
    </div>
  );
};

export default TaskImage;