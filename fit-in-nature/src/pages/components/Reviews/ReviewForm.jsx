import React, { useState } from 'react';
import { fetchWithAuth } from '../../../api/getWithToken';
import toast from 'react-hot-toast';

import ReviewStarRating from './ReviewStarRating';

function ReviewForm({ onClose, targetType, targetId }) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const baseUrl =
        process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';

      const response = await fetchWithAuth(`${baseUrl}/auth/submit_review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType,
          targetId,
          rating,
          reviewText,
        }),
      });

      if (!response.ok) {
        const errorMsg = `Failed to submit review (status ${response.status})`;
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }

      const result = await response.json();
      toast.success('Review submitted successfully!');
      console.log('Review submitted successfully:', result);

      // Clear form
      setRating(0);
      setReviewText('');

      onClose(); // close modal after success
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal fade show"
      style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        aria-describedby="modalDescription"
        tabIndex={-1}
      >
        <div className="modal-content">
          <div className="modal-header">
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body">
            <p id="modalDescription" className="visually-hidden">
              Use this form to submit a new review including rating and text.
            </p>

            <div className="container py-4 px-4">
              <div className="card shadow border-0 rounded-2">
                <div className="card-body p-4">
                  {/* Loading or show modal body */}
                  {loading ? (
                    <div className="text-center">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                        style={{ width: '3rem', height: '3rem' }}
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p>Submitting review...</p>
                    </div>
                  ) : (
                    <>
                      <h2 id="modalTitle" className="text-center p-2">
                        Tell us about your experience!
                      </h2>
                      <form onSubmit={handleSubmit}>
                        {/* Star rating */}
                        <div className="mb-3">
                          <label htmlFor="rating" className="form-label">
                            Rating:
                          </label>
                          <div className="fs-4">
                            <ReviewStarRating rating={rating} onChange={setRating} reviewable />
                          </div>
                        </div>

                        {/* Review text */}
                        <div className="mb-4">
                          <label htmlFor="reviewText" className="form-label">
                            Your Review:
                          </label>
                          <textarea
                            className="form-control"
                            id="reviewText"
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Share your experience..."
                            rows="3"
                          ></textarea>
                        </div>

                        <div className="d-grid">
                          <button type="submit" className="btn btn-primary btn-lg rounded-pill">
                            Submit Review
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReviewForm;
