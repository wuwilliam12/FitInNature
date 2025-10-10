import { useState } from "react";

// placeholder reviews for now
const reviews = [
  {
    id: 1,
    name: "Example",
    rating: 5,
    text: "Great experience!",
  },
  {
    id: 2,
    name: "Someone",
    rating: 4,
    text: "Fun stuff.",
  },
];

export function Reviews(props) {
  return (
    <>
      <div className="container py-5">
        {/* Reviews in cards */}
        <div className="row">
          <h2 className="text-center pb-2">Reviews</h2>

          {/* Reviews */}
          {reviews.map((review) => (
            <div key={review.id} className="">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">{review.name}</h5>
                  { /*star rating*/ }
                  <div>
                    {Array.from({ length: 5 }, (_, i) => (
                      <span
                        key={i}
                        className={
                          i < review.rating ?
                          "fa-solid fa-star text-warning"
                          : "fa-regular fa-star text-warning"
                        }
                      >
                      </span>
                    ))}
                  </div>
                  <p className="card-text pt-1">{review.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function ReviewsForm(props) {
  // track rating from the clickable stars
  const [rating, setRating] = useState(0);

  const handleClick = (index) => {
    setRating(index);
  }

  return (
    <>
      {/* Review submission */}
      <div className="container py-5 px-5">
        <div className="row justify-content-center">
          <div className="card shadow border-0 rounded-2">
            <div className="card-body p-4">
              <h2 className="text-center mb-4 fw-semibold">
                Tell us about your experience!
              </h2>

              <form>
                {/* Name input */}
                <div className="mb-3">
                  <label htmlFor="reviewer" className="form-label">
                    Your Name:
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="reviewer"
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
    </>
  );
}