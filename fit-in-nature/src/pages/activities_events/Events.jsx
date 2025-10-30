import { Link } from "react-router-dom";
import EventForm from "../components/EventForm";
import { BookmarksIcons } from "../ProfilePage";
import { useLoader } from "../utils/useLoader";
import { useState, useMemo, useEffect } from "react";
import FiltersDropdown from "../components/FiltersDropdown";
import { AE_KNOWN_TYPES, US_STATE_ABBRS } from "../../contants";
import Highlighter from "../components/Highlighter";

function Events() {
  const [fd, setFd] = useState({ cost: "", open_today: "", extra: {} });

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const {
    instances: events,
    loading,
    sort, setSort,
    order, setOrder,
    costFilter, setCostFilter,
    zip, setZip,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({
    model: "activities-events",
    extra: {
      ...fd.extra,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    },
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, setPage]);

  const filtersSig = useMemo(
    () => JSON.stringify({ extra: fd.extra, cost: costFilter }),
    [fd.extra, costFilter]
  );

  return (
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
          <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
            <p className="mb-3 mb-md-0">
              <strong>Total activities/events:</strong> {totalItems}
            </p>

            <div className="d-flex flex-wrap align-items-center">
              <label htmlFor="sortSelect" className="me-2">
                <strong>Sort by:</strong>
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="form-select d-inline-block w-auto"
              >
                <option value="date">Date</option>
                <option value="name">Name</option>
                <option value="type">Type</option>
                <option value="state">State</option>
                <option value="proximity">Proximity</option>
              </select>

              <label className="ms-3 me-2"><strong>Order:</strong></label>
              <button
                className="btn btn-outline-secondary"
                onClick={() => setOrder(order === "desc" ? "asc" : "desc")}
              >
                {order === "desc" ? "Z-A" : "A-Z"}
              </button>
            </div>
          </div>

          {/* Search + Filters */}
          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
            <div className="d-flex align-items-center">
              <input
                type="text"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control me-3 w-auto"
              />
            </div>

            <div className="d-flex justify-content-end align-items-center">
              <label htmlFor="zip" className="me-2">ZIP Code:</label>
              <input
                id="zip"
                type="text"
                inputMode="numeric"
                pattern="\\d{5}"
                placeholder={zip}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.target.value.length === 5) {
                    setZip(e.target.value);
                    localStorage.setItem("userZip", e.target.value);
                  }
                }}
                className="border rounded px-2 py-1 form-control w-25 me-3"
              />

              <FiltersDropdown
                model="activities-events"
                initialCost={costFilter}
                initialToday=""
                modelOptions={{ types: AE_KNOWN_TYPES, states: US_STATE_ABBRS }}
                onChange={({ cost, open_today: _ignored, extra }) => {
                  setFd({ cost, open_today: "", extra });
                  setCostFilter(cost);
                }}
              />
            </div>
          </div>

          {/* Grid */}
          <div className="row">
            {events.length < 1 ? (
              <p>No activities/events found.</p>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title row">
                        <div className="col-9">
                          <strong>Name:</strong> <Highlighter text={ev.name} query={debouncedSearch} />
                        </div>
                        <div className="col-3 d-flex justify-content-end">
                          <BookmarksIcons eventId={ev.id} />
                        </div>
                      </h5>
                      <ul className="list-unstyled">
                        <li><strong>Type:</strong> <Highlighter text={ev.type || "N/A"} query={debouncedSearch} /></li>
                        <li><strong>Date:</strong> <Highlighter text={ev.date || "TBD"} query={debouncedSearch} /></li>
                        <li><strong>Proximity:</strong> <Highlighter text={(ev.proximity || "N/A") + " miles"} query={debouncedSearch} /></li>
                        <li><strong>State:</strong> <Highlighter text={ev.state || "N/A"} query={debouncedSearch} /></li>
                        <li><strong>Cost:</strong> <Highlighter text={ev.cost || "Free"} query={debouncedSearch} /></li>
                        
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link to={`/models/activities_events/instances/${ev.id}`} className="btn btn-primary">
                        View {ev.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          <div className="d-flex justify-content-center align-items-center mt-4 gap-2">
            <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(1)}>« Start</button>
            <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>‹ Prev</button>
            <span className="mx-2">Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
            <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next ›</button>
            <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>End »</button>
          </div>
        </>
      )}
    </div>
  );
}

export default Events;
