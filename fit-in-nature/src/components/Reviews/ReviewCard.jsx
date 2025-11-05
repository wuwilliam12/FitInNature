import React from 'react';
import ReviewStarRating from './ReviewStarRating';

function ReviewCard({ review }) {
  return (
    <div className="flex-shrink-0" style={{ minWidth: '250px', maxWidth: '350px' }}>
      <div className="card h-100 shadow-sm border-0">
        <div className="card-body d-flex flex-column">
          <h5 className="card-title mb-2">{review.username}</h5>

          {/* Star Rating */}
          <ReviewStarRating rating={review.rating} />

          <p className="card-text text-muted">{review.review_text}</p>
        </div>
      </div>
    </div>
  );
}

export default ReviewCard;
