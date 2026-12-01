import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackText?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackText,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-rose-950/80 via-slate-900 to-indigo-950/80 text-white/80 select-none ${className}`}
        aria-label={alt}
      >
        <Sparkles className="w-5 h-5 text-rose-400/80 mb-1" />
        {fallbackText && (
          <span className="text-xs font-semibold tracking-tight px-2 text-center truncate max-w-full">
            {fallbackText.slice(0, 4)}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
    />
  );
};
