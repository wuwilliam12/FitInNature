import { useState } from "react";

// placeholder reviews for now
const reviews = [
  {
    id: 1,
    name: "Someone Lastname1",
    rating: 5,
    text: "Great experience!",
  },
  {
    id: 2,
    name: "Someone Lastname2",
    rating: 4,
    text: "Fun stuff how about adding more stuff like a playground aksjklajsklajlsjalksjkla.",
  },
  {
    id: 3,
    name: "Someone Lastname2",
    rating: 4,
    text: "Fun stuff.",
  },
  {
    id: 4,
    name: "Someone Lastname2",
    rating: 4,
    text: "Fun stuff.",
  },
  {
    id: 4,
    name: "Someone Lastname2",
    rating: 4,
    text: "Fun stuff.",
  },
  {
    id: 4,
    name: "Someone Lastname2",
    rating: 4,
    text: "Fun stuff.",
  },
];

//NONE OF THIS IS CONNECTED TO FOR SUMBISSION ONLY THE FRONEDN COMPONENTS
//change props to "review" later
function Reviews(props) {
  //likely change this to reflect database return (not returning all ratings for this instance I think)
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = reviews.length
                        ? (total / reviews.length).toFixed(1)
                        : 0;

  // track rating from the form
  const [rating, setRating] = useState(0);

  // sets rating for stars
  const handleClick = (index) => {
    setRating(index);
  }

  return (
    <>
      <div className="container py-5">
        {/* Reviews in cards */}
        <div className="row">
          <h2 className="pb-2 ps-4">Reviews</h2>
          {/* Average rating info */}
          <div className="d-flex justify-content-between align-items-center mb-2 px-4 flex-wrap">
            {/* Average rating */}
            <div className="d-flex align-items-center mb-2 mb-md-0">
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Reviews;