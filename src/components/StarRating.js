/**
 * ShopSphere - Star Rating Component
 * Supports both read-only display with fractional ratings and interactive star selection for review submission.
 */

import React from 'react';

const StarRating = ({ rating = 0, count, interactive = false, onRatingChange, size = 'md' }) => {
  const numericRating = parseFloat(rating) || 0;
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={`star-rating-container rating-${size}`}>
      <div className="stars-wrapper">
        {stars.map((star) => {
          const filled = star <= Math.round(numericRating);
          return (
            <span
              key={star}
              className={`star-icon ${filled ? 'star-filled' : 'star-empty'} ${interactive ? 'star-interactive' : ''}`}
              onClick={() => interactive && onRatingChange && onRatingChange(star)}
              title={interactive ? `Rate ${star} star${star > 1 ? 's' : ''}` : `${numericRating} out of 5`}
            >
              ★
            </span>
          );
        })}
      </div>
      {count !== undefined && (
        <span className="rating-count">
          {numericRating > 0 ? numericRating.toFixed(1) : 'New'} ({count})
        </span>
      )}
    </div>
  );
};

export default StarRating;
