import React, { useState, useEffect } from 'react';

/**
 * Composant TimeRemaining - Affiche le temps restant avant l'échéance d'une tâche
 * Responsabilité : Calculer et afficher le temps restant avec indicateurs visuels
 */
const TimeRemaining = ({ endDate, startDate, status }) => {
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isExpired, setIsExpired] = useState(false);
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    const calculateTimeRemaining = () => {
      if (!endDate) return;

      const now = new Date();
      const end = new Date(endDate);
      const start = startDate ? new Date(startDate) : null;

      // Vérifier si la tâche a commencé
      if (start && now < start) {
        setIsStarted(false);
        setTimeRemaining(null);
        return;
      }

      setIsStarted(true);

      // Calculer le temps restant
      const diff = end - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeRemaining(null);
        return;
      }

      setIsExpired(false);

      // Convertir en jours, heures, minutes
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeRemaining({ days, hours, minutes });
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 60000); // Mise à jour chaque minute

    return () => clearInterval(interval);
  }, [endDate, startDate]);

  if (!endDate || status === 'TERMINEE') return null;

  // Si la tâche n'a pas encore commencé
  if (!isStarted && startDate) {
    const start = new Date(startDate);
    return (
      <div className="flex items-center space-x-2 text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Débute le {start.toLocaleDateString('fr-FR')} à {start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    );
  }

  // Si la tâche est expirée
  if (isExpired) {
    return (
      <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 px-2 py-1 rounded">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
        <span>Échéance dépassée</span>
      </div>
    );
  }

  // Si pas de temps restant calculé
  if (!timeRemaining) return null;

  // Déterminer la couleur selon l'urgence
  const getUrgencyColor = () => {
    if (timeRemaining.days === 0 && timeRemaining.hours < 24) return 'text-red-600 bg-red-50';
    if (timeRemaining.days <= 1) return 'text-orange-600 bg-orange-50';
    if (timeRemaining.days <= 3) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const formatTime = () => {
    if (timeRemaining.days > 0) {
      return `${timeRemaining.days}j ${timeRemaining.hours}h`;
    } else if (timeRemaining.hours > 0) {
      return `${timeRemaining.hours}h ${timeRemaining.minutes}min`;
    } else {
      return `${timeRemaining.minutes}min`;
    }
  };

  return (
    <div className={`flex items-center space-x-2 text-sm px-2 py-1 rounded ${getUrgencyColor()}`}>
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>Échéance dans {formatTime()}</span>
    </div>
  );
};

export default TimeRemaining;