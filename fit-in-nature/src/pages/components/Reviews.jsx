import { useState, useEffect } from "react";
import { fetchWithAuth } from "../../api/getWithToken";



function Reviews({ targetType, targetId }) {
  const [reviews, setReviews] = useState([]);


  useEffect(() => {
    async function getReviews() {
      console.log("Fetching reviews for:", targetType, targetId);

      try {
        const baseUrl =
          process.env.NODE_ENV === "production"
            ? "https://cs373-backend.fitinnature.me"
            : "http://localhost:8080";

        const response = await fetch(
          `${baseUrl}/api/reviews?targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(targetId)}`
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch reviews (status ${response.status})`);
        }

        const data = await response.json();
        setReviews(data.reviews || []); // store as list in state
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
    }

    getReviews();
  }, [targetType, targetId]);

  // calculate average rating
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = reviews.length ? total / reviews.length : 0;

  // handle review form inputs
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  // sets rating for stars
  const handleClick = (index) => {
    setRating(index);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submitting review:", { rating, reviewText, targetType, targetId });

    try {
			const baseUrl =
				process.env.NODE_ENV === "production"
					? "https://cs373-backend.fitinnature.me"
					: "http://localhost:8080";
      const res = await fetchWithAuth(`${baseUrl}/auth/submit_review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetType,
          targetId,
          rating,
          reviewText,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit review");
      }

      const result = await res.json();
      console.log("Review submitted successfully:", result);
    } catch (error) {
      console.error("Error submitting review:", error);
    }
  }

  return (
    <>
      <div className="container py-5">
        <div className="row">
          <h2 className="pb-2 ps-4">Reviews</h2>
          {/* Average rating info */}
          <div className="d-flex justify-content-between align-items-center mb-2 px-4 flex-wrap">
            {/* Average rating */}
            <div className="d-flex align-items-center mb-2 mb-md-0">
              <span className="fs-4 fw-semibold text-dark me-2">{averageRating.toFixed(1)}</span>
              {Array.from({ length: 5 }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < Math.floor(averageRating)
                      ? "fa-solid fa-star text-warning me-1"
                      : "fa-regular fa-star text-warning me-1"
                  }
                ></span>
              ))}
              <span className="ms-2 text-muted">Out of {reviews.length} reviews</span>
            </div>

            {/* Own review button */}
            <div>
              <button
                type="button"
                className="btn btn-primary btn-md rounded-pill"
                data-bs-toggle="modal"
                data-bs-target="#reviewModal"
              >
                Submit your own review!
              </button>
            </div>
          </div>
        </div>

        {/* Individual Reviews */}
        <div className="row">
          {/* Scroll bar for reviews for less clutter */}
          <div className="d-flex overflow-auto py-3" style={{ gap: "2rem" }}>
            {reviews.map((review) => (
              <div key={review.id} className="flex-shrink-0" style={{ minWidth: "250px", maxWidth:"350px" }}>
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title mb-2">{review.username}</h5>

                    {/* Star Rating */}
                    <div className="mb-2">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className={
                            i < review.rating
                              ? "fa-solid fa-star text-warning me-1"
                              : "fa-regular fa-star text-warning me-1"
                          }
                        ></span>
                      ))}
                    </div>

                    <p className="card-text text-muted">{review.review_text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal for review form */}
      <div
        className="modal fade"
        id="reviewModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              {/* Review Form */}
              <div className="container py-5 px-5">
                <div className="row justify-content-center">
                  <div className="card shadow border-0 rounded-2">
                    <div className="card-body p-4">
                      <h2 className="text-center p-2">Tell us about your experience!</h2>
                      <form onSubmit={handleSubmit}>
                        {/* Star rating */}
                        <div className="mb-3">
                          <label htmlFor="rating" className="form-label">
                            Rating:
                          </label>
                          <div className="fs-4">
                            {Array.from({ length: 5 }, (_, i) => (
                              <span
                                key={i + 1}
                                className={`me-1 ${
                                  i + 1 <= rating
                                    ? "fa-solid fa-star text-warning"
                                    : "fa-regular fa-star text-warning"
                                }`}
                                style={{ cursor: "pointer" }}
                                onClick={() => handleClick(i + 1)}
                              ></span>
                            ))}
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

                        {/* Submit button */}
                        <div className="d-grid">
                          <button type="submit" className="btn btn-primary btn-lg rounded-pill">
                            Submit Review
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Reviews;