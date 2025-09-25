import React from 'react';

/**
 * Composant StatusBadge pour afficher les statuts des tâches
 * Single Responsibility : Afficher uniquement les badges de statut
 */
const StatusBadge = ({ status, size = 'sm', disabled = false, className = '' }) => {
  // Fonction pour obtenir les styles selon le statut
  const getStatusStyles = (status) => {
    switch (status) {
      case 'A_FAIRE':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'EN_COURS':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'TERMINEE':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Fonction pour obtenir le texte du statut
  const getStatusText = (status) => {
    switch (status) {
      case 'A_FAIRE':
        return 'À faire';
      case 'EN_COURS':
        return 'En cours';
      case 'TERMINEE':
        return 'Terminé';
      default:
        return status;
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-lg border
        ${sizeClasses[size]}
        ${getStatusStyles(status)}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {getStatusText(status)}
    </span>
  );
};

export default StatusBadge;