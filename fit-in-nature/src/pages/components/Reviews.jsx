import React, { useState, useEffect } from 'react';

import { getReviews } from '../../api/getReviews';

import ReviewForm from './Reviews/ReviewForm'; //fix imports later
import ReviewSummary from './Reviews/ReviewSummary';
import ReviewCard from './Reviews/ReviewCard';

function Reviews({ targetType, targetId }) {
  const [reviews, setReviews] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Obtain data about reviews
  useEffect(() => {
    const fetchReviews = async () => {
      const data = await getReviews(targetType, targetId);
      setReviews(data);
    };

    fetchReviews();
  }, [targetType, targetId]);

  // Calculate review summary details
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = reviews.length ? total / reviews.length : 0;

  return (
    <>
      <div className="container py-5">
        {/* Review Header/ */}
        <div className="row">
          <h2 className="pb-2 ps-4">Reviews</h2>
          <div className="d-flex justify-content-between align-items-center mb-2 px-4 flex-wrap">
            <ReviewSummary average={averageRating} count={reviews.length} />
            <button
              type="button"
              className="btn btn-primary btn-md rounded-pill"
              onClick={() => setShowModal(true)}
            >
              Submit your own review!
            </button>
          </div>
        </div>

        {/* Individual Reviews */}
        <div className="row">
          <div className="d-flex overflow-auto py-3" style={{ gap: '2rem' }}>
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      </div>

      {/* Modal for review form */}
      {showModal && (
        <ReviewForm
          targetType={targetType}
          targetId={targetId}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}

export default Reviews;
