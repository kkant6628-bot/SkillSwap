import React from 'react';
import { Star } from 'lucide-react';

export function RatingStars({
  value = 0,
  count = null,
  interactive = false,
  onChange,
  size = 15,
}) {
  const rounded = Math.round(value * 10) / 10;

  if (interactive) {
    return (
      <div className="star-picker" role="radiogroup" aria-label="Session rating">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              className={`star-btn ${active ? 'active' : ''}`}
              onClick={() => onChange?.(star)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              aria-checked={value === star}
              role="radio"
            >
              <Star
                size={size + 3}
                fill={active ? '#f59e0b' : 'none'}
                stroke={active ? '#f59e0b' : '#94a3b8'}
              />
            </button>
          );
        })}
        <span className="star-picker-label">{value > 0 ? `${value} / 5` : 'Select stars'}</span>
      </div>
    );
  }

  return (
    <span className="rating-display">
      <Star
        size={size}
        fill={count === 0 ? '#e2e8f0' : '#f59e0b'}
        stroke={count === 0 ? '#cbd5e1' : '#f59e0b'}
      />
      <span className="rating-value">{count === 0 ? 'New' : rounded.toFixed(1)}</span>
      {count !== null && count > 0 && <span className="rating-count">({count})</span>}
    </span>
  );
}
