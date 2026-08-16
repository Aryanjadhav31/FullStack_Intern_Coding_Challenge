import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const StarRating = ({
  value = 0,
  onChange,
  readOnly = false,
  size = 'md',
  showLabel = true,
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const currentDisplayValue = hoverValue || value || 0;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const isFilled = starIndex <= Math.round(currentDisplayValue);
          return (
            <button
              key={starIndex}
              type="button"
              disabled={readOnly}
              onClick={() => !readOnly && onChange && onChange(starIndex)}
              onMouseEnter={() => !readOnly && setHoverValue(starIndex)}
              onMouseLeave={() => !readOnly && setHoverValue(0)}
              className={`${
                readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
              } transition-all duration-150 p-0.5 focus:outline-none`}
              title={`${starIndex} Star${starIndex > 1 ? 's' : ''}`}
            >
              <Star
                className={`${starSizes[size] || starSizes.md} ${
                  isFilled
                    ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                    : 'fill-slate-800 text-slate-600'
                } transition-colors`}
              />
            </button>
          );
        })}
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-300 ml-1">
          {value ? value.toFixed(1) : 'Not rated'}
        </span>
      )}
    </div>
  );
};

export default StarRating;
