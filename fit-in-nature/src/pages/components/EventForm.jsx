import { useState } from "react";
import { useUser } from "../../contexts/UserContext";

function EventForm() {
  // State for form inputs
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventOrg, setEventOrg] = useState("");
  const [eventPrice, setEventPrice] = useState("");
  const [eventText, setEventText] = useState("");
  const [eventMedia, setEventMedia] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    // SUBMIT EVENT - CALL BACKEND HERE:
    console.log("Event submitted:", { eventName, eventDate, eventOrg, eventPrice, eventText, eventMedia });
  };

	return (
		<>
			<div>
				{/* Submit event button */}
            <div>
              <button
                type="button"
                className="btn btn-primary btn-md rounded-pill"
                data-bs-toggle="modal"
                data-bs-target="#eventModal"
              >
                Create an Event
              </button>
            </div>
			</div>

			{/* Modal for event submission */}
      <div
        className="modal fade"
        id="eventModal"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-xl">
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
              <div className="container py-5 px-5">
                <div className="row justify-content-center">
                  <div className="card shadow border-0 rounded-2">
                    <div className="card-body p-4">
                      <h2 className="text-center p-2">Enter In Event Details</h2>
                      <form onSubmit={handleSubmit}>
												{/* Event name input */}
                        <div className="mb-3">
                          <label htmlFor="eventName" className="form-label">
                            Event Name:
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="eventName"
                            value={eventName}
                            onChange={(e) => setEventName(e.target.value)}
                            placeholder="Enter event name"
                          />
                        </div>

                        {/* Event date input */}
                        <div className="mb-3">
                          <label htmlFor="eventDate" className="form-label">
                            Date:
                          </label>
                          <input
                            type="date"
                            className="form-control"
                            id="eventDate"
                            value={eventDate}
                            onChange={(e) => setEventDate(e.target.value)}
                          />
                        </div>

												{/* Event organization/contact input */}
                        <div className="mb-3">
                          <label htmlFor="eventOrg" className="form-label">
                            Organization/Contact:
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="eventOrg"
                            value={eventOrg}
                            onChange={(e) => setEventOrg(e.target.value)}
                            placeholder="Enter organization/contact"
                          />
                        </div>

												{/* Event price input */}
                        <div className="mb-3">
                          <label htmlFor="eventPrice" className="form-label">
                            Price:
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="eventPrice"
                            value={eventPrice}
                            onChange={(e) => setEventPrice(e.target.value)}
                            placeholder="Enter price"
                          />
                        </div>

                        {/* Description text */}
                        <div className="mb-4">
                          <label htmlFor="eventText" className="form-label">
                            Description:
                          </label>
                          <textarea
                            className="form-control"
                            id="eventText"
                            value={eventText}
                            onChange={(e) => setEventText(e.target.value)}
                            placeholder="Describe the event..."
                            rows="4"
                          ></textarea>
                        </div>

                        {/* Media upload (optional) */}
                        <div className="mb-4">
                          <label htmlFor="eventMedia" className="form-label">
                            Upload Media:
                          </label>
                          <input
                            type="file"
                            className="form-control"
                            id="eventMedia"
                            onChange={(e) => setEventMedia(e.target.files[0])}
                          />
                        </div>

                        {/* Submit button */}
                        <div className="d-grid">
                          <button type="submit" className="btn btn-primary btn-lg rounded-pill">
                            Submit Event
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
	)
}

export default EventForm;