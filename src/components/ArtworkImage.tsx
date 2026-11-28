import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ArtworkImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ArtworkImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ArtworkImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-surface-container-low via-primary-fixed/40 to-tertiary-fixed/50 p-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-surface-container-lowest/90 flex items-center justify-center text-primary shadow-sm mb-2">
          <ImageIcon className="w-6 h-6" />
        </div>
        {fallbackTitle && (
          <p className="font-display text-sm font-bold text-on-surface line-clamp-2 max-w-[180px]">
            {fallbackTitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
