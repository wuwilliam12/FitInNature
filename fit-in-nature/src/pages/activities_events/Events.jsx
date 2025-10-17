import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import EventForm from "../components/EventForm";
import { BookmarksIcons } from "../ProfilePage";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("date");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const perPage = 20;

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const baseUrl =
          process.env.NODE_ENV === "production"
            ? "https://cs373-backend.fitinnature.me"
            : "http://localhost:8080";

        const res = await fetch(
          `${baseUrl}/api/activities-events?page=${page}&per_page=${perPage}`
        );
        const json = await res.json();

        setEvents(json.items || []);
        setTotalPages(json.total_pages || 1);
        setTotalItems(json.total_items || 0);
      } catch (err) {
        console.error("Error fetching activities/events:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [page]);

  const sorted = useMemo(() => {
    const toKey = (e) =>
      sortBy === "name"
        ? e.name
        : sortBy === "category"
        ? e.type
        : e.date || "";
    return [...events].sort((a, b) =>
      (toKey(a) || "").localeCompare(toKey(b) || "")
    );
  }, [events, sortBy]);

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <div className="row">
          <div className="col-6">
            <h1>Activities / Events</h1>
          </div>
          <div className="col-6 d-flex justify-content-end">
            <EventForm />
          </div>
        </div>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading events...</p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total activities/events: </strong> {totalItems}
              </p>
              <div>
                <label htmlFor="sortSelect" className="me-2"><strong>Sort by:</strong></label>
                <select
                  id="sortSelect"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="date">Date (A–Z)</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="category">Category (A–Z)</option>
                </select>
              </div>
            </div>

            <div className="row">
              {sorted.map((ev) => (
                <div key={ev.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title row">
                        <div className="col-9">
                          <strong>Name:</strong> {ev.name}
                        </div>
                        <div className="col-3 d-flex justify-content-end">
                          < BookmarksIcons/>
                        </div>
                      </h5>
                      <ul className="list-unstyled">
                        <li>
                          <strong>Category:</strong> {ev.type || "N/A"}
                        </li>
                        <li>
                          <strong>Date:</strong> {ev.date || "TBD"}
                        </li>
                        <li>
                          <strong>Location:</strong> {ev.location || "N/A"}
                        </li>
                        <li>
                          <strong>Cost:</strong> {ev.cost || "Free"}
                        </li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`/models/activities_events/instances/${encodeURIComponent(
                          ev.id
                        )}`}
                        className="btn btn-primary"
                      >
                        View {ev.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-center align-items-center mt-4">
              <button
                className="btn btn-outline-secondary me-3"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </button>
              <span>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                className="btn btn-outline-secondary ms-3"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Events;