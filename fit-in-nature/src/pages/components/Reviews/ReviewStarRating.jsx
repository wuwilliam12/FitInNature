import React from 'react';

function ReviewStarRating({ rating, onChange, reviewable = false }) {
  // Handle keyboard navigation of selecting star review
  const handleKeyDown = (e, starValue) => {
    if (!reviewable) return;

    if (e.key === 'ArrowRight') {
      // Increase score
      e.preventDefault();
      onChange(Math.min(rating + 1, 5));
    } else if (e.key === 'ArrowLeft') {
      // Decrease score
      e.preventDefault();
      onChange(Math.max(rating - 1, 1));
    } else if (e.key === 'Enter') {
      // Select score
      e.preventDefault();
      onChange(starValue);
    }
  };

  return (
    <>
      <div role={reviewable ? 'radiogroup' : undefined} aria-label="Star rating">
        {Array.from({ length: 5 }, (_, i) => {
          const starValue = i + 1;
          const filled = starValue <= rating;

          const classes = filled ? 'fa-solid fa-star' : 'fa-regular fa-star';

          return (
            <span
              key={starValue}
              role={reviewable ? 'radio' : undefined}
              aria-checked={reviewable ? filled : undefined}
              tabIndex={reviewable ? 0 : undefined}
              style={{
                cursor: reviewable ? 'pointer' : 'default',
                fontSize: '1.5rem',
                color: '#ffc107',
                marginRight: '4px',
              }}
              onClick={reviewable ? () => onChange(starValue) : undefined}
              onKeyDown={reviewable ? (e) => handleKeyDown(e, starValue) : undefined}
            >
              <i className={classes}></i>
            </span>
          );
        })}
      </div>
    </>
  );
}

export default ReviewStarRating;
