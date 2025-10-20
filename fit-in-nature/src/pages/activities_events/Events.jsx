import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import EventForm from "../components/EventForm";
import { BookmarksIcons } from "../ProfilePage";

function Events() {
  const [searchParams, setSearchParams] = useSearchParams();

  const perPage = 15;

  // 1) Initialize from URL (fallbacks)
  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const initialSort = searchParams.get("sort") || "date a-z";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState(initialSort);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // 2) Keep URL in sync when state changes
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    next.set("sort", sortBy);
    next.set("per_page", String(perPage)); // optional
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, perPage]);

  // 3) Fetch with current page/sort (poll until data exists)
  useEffect(() => {
    let cancelled = false;
    let timerId;

    async function fetchOnce({ signal }) {
      const baseUrl =
        process.env.NODE_ENV === "production"
          ? "https://cs373-backend.fitinnature.me"
          : "http://localhost:8080";

      const [field, dirTxt] = (sortBy || "date a-z").split(" ");
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
        sort: field, // "date" | "name" | "category"
        order: dirTxt?.includes("z-a") ? "desc" : "asc",
      });

      const res = await fetch(`${baseUrl}/api/activities-events?${params}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    }

    async function poll(attempt = 0, delayMs = 1000) {
      if (cancelled) return;
      setLoading(true);

      const controller = new AbortController();
      try {
        const json = await fetchOnce({ signal: controller.signal });

        const items = json?.items ?? [];
        const tp = json?.total_pages ?? 1;
        const ti = json?.total_items ?? 0;

        // Consider "ready" when there is any data (or pages > 1).
        const ready = items.length > 0 || ti > 0 || tp > 1;

        if (ready) {
          if (cancelled) return;
          setEvents(items);
          setTotalPages(tp || 1);
          setTotalItems(ti || 0);
          if (page > (tp || 1)) setPage(tp || 1);
          setLoading(false);
          return; // stop polling
        }
      } catch (e) {
        // Network/5xx while DB warms up: keep polling
        // console.debug("poll error (will retry):", e);
      }

      // schedule next try with backoff
      const nextDelay = Math.min(10000, Math.floor(delayMs * 1.6)); // cap at 10s
      timerId = setTimeout(() => poll(attempt + 1, nextDelay), nextDelay);
    }

    poll();

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [page, perPage, sortBy]);

  return (
    <>
      <Navigation />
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
                  onChange={(e) => { setSortBy(e.target.value); setPage(1); }} // reset page on sort change
                  className="form-select d-inline-block w-auto"
                >
                  <option value="date a-z">Date (A–Z)</option>
                  <option value="date z-a">Date (Z–A)</option>
                  <option value="name a-z">Name (A–Z)</option>
                  <option value="name z-a">Name (Z–A)</option>
                  <option value="category a-z">Category (A–Z)</option>
                  <option value="category z-a">Category (Z–A)</option>
                </select>
              </div>
            </div>

            <div className="row">
              {events.map((ev) => {
                const eventSlug = encodeURIComponent(ev.name);
                const phone = ev.contactphone && ev.contactphone !== "N/A" ? ev.contactphone : null;
                const email = ev.contactemail && ev.contactemail !== "N/A" ? ev.contactemail : null;

                return (
                  <div key={ev.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title row">
                          <div className="col-9"><strong>Name:</strong> {ev.name}</div>
                          <div className="col-3 d-flex justify-content-end"><BookmarksIcons /></div>
                        </h5>
                        <ul className="list-unstyled">
                          <li><strong>Category:</strong> {ev.type || "N/A"}</li>
                          <li><strong>Date:</strong> {ev.date || "TBD"}</li>
                          <li><strong>Location:</strong> {ev.location || "N/A"}</li>
                          <li><strong>Cost:</strong> {ev.cost || "Free"}</li>
                        </ul>
                      </div>
                      <div className="card-footer text-center">
                        <Link
                          to={`/models/activities_events/instances/${eventSlug}`}
                          className="btn btn-primary"
                        >
                          View {ev.name}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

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
      <Footer />
    </>
  );
}

export default Events;
