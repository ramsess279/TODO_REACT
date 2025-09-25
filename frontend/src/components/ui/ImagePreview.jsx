import React from 'react';

/**
 * Composant ImagePreview pour afficher les aperçus d'images
 * Single Responsibility : Gérer l'affichage des images avec gestion des URLs d'objets
 */
const ImagePreview = ({
  src,
  alt = 'Image',
  size = 'md',
  className = '',
  showPlaceholder = true,
  placeholderIcon = true
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32'
  };

  if (!src && showPlaceholder) {
    return (
      <div className={`${sizeClasses[size]} bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center ${className}`}>
        {placeholderIcon && (
          <svg
            className="w-6 h-6 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        )}
      </div>
    );
  }

  if (!src) return null;

  return (
    <img
      src={src}
      alt={alt}
      className={`${sizeClasses[size]} object-cover rounded-lg border border-gray-200 ${className}`}
    />
  );
};

export default ImagePreview;