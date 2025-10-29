import { Link } from "react-router-dom";
import EventForm from "../components/EventForm";
import { BookmarksIcons } from "../ProfilePage";
import { useLoader } from "../utils/useLoader";
import { useState } from "react";

function Events() {
  const {
    instances: events,
    loading,
    sortBy, setSortBy,
    costFilter, setCostFilter,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({ model: "activities-events" });

  const [searchTerm, setSearchTerm] = useState("");

  return (
    <>
      <div className="container py-5">
        <div className="row">
          <div className="col-6"><h1>Activities / Events</h1></div>
          <div className="col-6 d-flex justify-content-end"><EventForm /></div>
        </div>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading activities/events...</p>
          </div>
        ) : (
          <>
            {/* Controls */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total activities/events:</strong> {totalItems}
              </p>

              <div className="d-flex flex-wrap align-items-center">
                {/* Search input */}
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                  className="form-control me-3 w-auto"
                />

                <label htmlFor="sortSelect" className="me-2"><strong>Sort by:</strong></label>
                <select
                  id="sortSelect"
                  value={sortBy}
                  onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="date a-z">Date (A–Z)</option>
                  <option value="date z-a">Date (Z–A)</option>
                  <option value="name a-z">Name (A–Z)</option>
                  <option value="name z-a">Name (Z–A)</option>
                  <option value="type a-z">Type (A–Z)</option>
                  <option value="type z-a">Type (Z–A)</option>
                </select>

                <label htmlFor="costFilter" className="ms-3 me-2"><strong>Cost:</strong></label>
                <select
                  id="costFilter"
                  value={costFilter}
                  onChange={(e) => { setCostFilter(e.target.value); setPage(1); }}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="all">All</option>
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            {/* Grid */}
            <div className="row">
              {events.filter((ev) =>
                ev.name.toLowerCase().includes(searchTerm.toLowerCase())
              ).length < 1 && (
                <p>No activities/events found matching your search</p>
              )}

              {events
                .filter((ev) =>
                  ev.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((ev) => (
                  <div key={ev.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title row">
                          <div className="col-9"><strong>Name:</strong> {ev.name}</div>
                          <div className="col-3 d-flex justify-content-end"><BookmarksIcons eventId={ev.id} /></div>
                        </h5>
                        <ul className="list-unstyled">
                          <li><strong>Type:</strong> {ev.type || "N/A"}</li>
                          <li><strong>Date:</strong> {ev.date || "TBD"}</li>
                          <li><strong>Location:</strong> {ev.location || "N/A"}</li>
                          <li><strong>Cost:</strong> {ev.cost || "Free"}</li>
                        </ul>
                      </div>
                      <div className="card-footer text-center">
                        <Link
                          to={`/models/activities_events/instances/${ev.id}`}
                          className="btn btn-primary"
                        >
                          View {ev.name}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Pagination */}
            <div className="d-flex justify-content-center align-items-center mt-4 gap-2">
              <button
                className="btn btn-outline-secondary"
                disabled={page <= 1}
                onClick={() => setPage(1)}
              >
                « Start
              </button>
              <button
                className="btn btn-outline-secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ‹ Prev
              </button>
              <span className="mx-2">Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
              <button
                className="btn btn-outline-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next ›
              </button>
              <button
                className="btn btn-outline-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage(totalPages)}
              >
                End »
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default Events;
