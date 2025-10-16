import { useState } from "react";

// Placeholder reviews
const testreviews = [
  {
    id: 1,
    name: "Alex Johnson",
    rating: 5,
    text: "Fantastic experience! Everything was organized and smooth. Would definitely come again.",
  },
  {
    id: 2,
    name: "Taylor Nguyen",
    rating: 4,
    text: "Really fun overall. Could use a few more activities, but the staff were super friendly.",
  },
  {
    id: 3,
    name: "Jordan Lee",
    rating: 3,
    text: "It was okay — not bad, but not amazing either. Some areas could use a bit more attention to detail.",
  },
  {
    id: 4,
    name: "Samantha Patel",
    rating: 5,
    text: "Loved it! Great environment and well maintained. Highly recommend to anyone looking for a relaxing time.",
  },
  {
    id: 5,
    name: "Chris Miller",
    rating: 2,
    text: "A bit disappointing. Long wait times and the staff seemed overwhelmed. Hopefully it improves.",
  },
  {
    id: 6,
    name: "Maria Lopez",
    rating: 4,
    text: "Nice experience! The setup was clean and well-organized. I'd come back again.",
  },
  {
    id: 7,
    name: "Ethan Brown",
    rating: 5,
    text: "Perfect! My family and I had an amazing time. Totally worth it.",
  },
  {
    id: 8,
    name: "Lily Chen",
    rating: 4,
    text: "Good vibes, friendly people, and lots to do. The food could be better though.",
  },
  {
    id: 9,
    name: "Michael Smith",
    rating: 3,
    text: "Average experience. It wasn't bad, but I expected a bit more based on the reviews.",
  },
  {
    id: 10,
    name: "Olivia Davis",
    rating: 5,
    text: "Absolutely loved it! Everything was spotless and the team went above and beyond.",
  },
];

// Use review prop - HOOK UP BACKEND CALL ON INSTANCE PAGES
function Reviews({ reviews }) {
  // use test reviews if none provided
  reviews = reviews || testreviews;

  // calculate average rating
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = reviews.length ? total / reviews.length : 0;

  // handle review form inputs
  const [reviewer, setReviewer] = useState("");
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  // sets rating for stars
  const handleClick = (index) => {
    setRating(index);
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    // SUBMIT REVIEW - CALL BACKEND HERE:
    console.log("Review submitted:", { reviewer, rating, reviewText });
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
                    <h5 className="card-title mb-2">{review.name}</h5>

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

                    <p className="card-text text-muted">{review.text}</p>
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
                        {/* Name input */}
                        <div className="mb-3">
                          <label htmlFor="reviewer" className="form-label">
                            Your Name:
                          </label>
                          <input
                            className="form-control"
                            type="text"
                            id="reviewer"
                            value={reviewer}
                            onChange={(e) => setReviewer(e.target.value)}
                            placeholder="Enter your name"
                          />
                        </div>

                        {/* Star rating */}
                        <div className="mb-3">
                          <label htmlFor="starRating" className="form-label">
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