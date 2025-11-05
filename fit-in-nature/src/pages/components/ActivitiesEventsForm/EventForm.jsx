import React, { useState } from 'react';
import { fetchWithAuth } from '../../../api/getWithToken';
import { BASE_URL } from '../../../api/config';
import { handleApiResponse } from '../../../util/handleApiResponse';
import toast from 'react-hot-toast';
import 'bootstrap/dist/css/bootstrap.min.css';

function EventForm() {
  // State for form inputs
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventPrice, setEventPrice] = useState('');
  const [eventText, setEventText] = useState('');
  const [eventPictures, setEventPictures] = useState('');

  // Form states
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Handle event form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    console.log('Event submitted:', {
      eventName,
      eventDate,
      eventLocation,
      eventPrice,
      eventText,
      eventPictures,
    });

    try {
      const res = await fetchWithAuth(`${BASE_URL}/auth/submit_event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventName,
          eventDate,
          eventLocation,
          eventPrice,
          eventText,
          images: eventPictures.split(',').map((s) => s.trim()),
        }),
      });

      // Error handling
      await handleApiResponse(res, 'Error submitting event', 'Event submitted successfully!');

      // close modal
      setShowModal(false);

      // Reset form fields
      setEventName('');
      setEventDate('');
      setEventLocation('');
      setEventPrice('');
      setEventText('');
      setEventPictures('');
    } catch (err) {
      console.error('Error submitting event', err);
      toast.error('Unable to submit event. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div>
        {/* Submit event button */}
        <div>
          <button
            type="button"
            className="btn btn-primary btn-md rounded-pill"
            onClick={() => setShowModal(true)}
          >
            Create an Event
          </button>
        </div>
      </div>

      {/* Modal for event submission */}
      {showModal && (
        <div
          className="modal fade show"
          style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div
            className="modal-dialog modal-xl"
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
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p id="modalDescription" className="visually-hidden">
                  Use this form to submit a new event including date, location, and description.
                </p>

                <div className="container py-5 px-5">
                  <div className="row justify-content-center">
                    <div className="card shadow border-0 rounded-2">
                      <div className="card-body p-4">
                        {loading ? (
                          <div className="text-center">
                            <div
                              className="spinner-border text-primary"
                              role="status"
                              style={{ width: '3rem', height: '3rem' }}
                            >
                              <span className="visually-hidden">Loading...</span>
                            </div>
                            <p>Submitting event...</p>
                          </div>
                        ) : (
                          <>
                            <h2 id="modalDescription" className="text-center p-2">
                              Create a New Event
                            </h2>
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

                              {/* Event location input */}
                              <div className="mb-3">
                                <label htmlFor="eventLocation" className="form-label">
                                  Location:
                                </label>
                                <input
                                  type="text"
                                  className="form-control"
                                  id="eventLocation"
                                  value={eventLocation}
                                  onChange={(e) => setEventLocation(e.target.value)}
                                  placeholder="Enter the location"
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
                                <label htmlFor="eventPictures" className="form-label">
                                  Upload Picture URLs (separate multiple URLs with commas):
                                </label>
                                <input
                                  type="text"
                                  className="form-control"
                                  id="eventPictures"
                                  value={eventPictures}
                                  onChange={(e) => setEventPictures(e.target.value)}
                                />
                              </div>

                              {/* Submit button */}
                              <div className="d-grid">
                                <button
                                  type="submit"
                                  className="btn btn-primary btn-lg rounded-pill"
                                >
                                  Submit Event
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
        </div>
      )}
    </>
  );
}

export default EventForm;
