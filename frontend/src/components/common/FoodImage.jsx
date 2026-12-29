import { useState } from 'react';
import { FaUtensils } from 'react-icons/fa';

export default function FoodImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-spicy-50 via-flame-50 to-amber-50 text-spicy-500 ${className}`}
      >
        <FaUtensils className="text-3xl opacity-70" />
        <span className="mt-2 px-3 text-center text-xs font-semibold text-spicy-700/80 line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
