import React from 'react';
import ReviewStarRating from './ReviewStarRating';

function ReviewSummary({ average, count }) {
  return (
    <div className="d-flex align-items-center mb-2 mb-md-0">
      <span className="fs-4 fw-semibold text-dark me-2">{average.toFixed(1)}</span>
      <ReviewStarRating rating={average} />
      <span className="ms-2 text-muted">Out of {count} reviews</span>
    </div>
  );
}

export default ReviewSummary;
