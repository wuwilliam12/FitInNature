import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";

function Centers() {
  const [searchParams, setSearchParams] = useSearchParams();

  const perPage = 15;

  // 1) Initialize from URL (fallbacks if missing)
  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const initialSort = searchParams.get("sort") || "name a-z";

  const [visitorCenters, setVisitorCenters] = useState([]);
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
    next.set("per_page", String(perPage)); // optional but nice
    // Only update if something actually changed (prevents history spam)
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
  }, [page, sortBy, perPage]); // eslint-disable-line react-hooks/exhaustive-deps

  // 3) Fetch with current page/sort — poll until data is ready
  useEffect(() => {
    let cancelled = false;
    let timerId;

    const baseUrl =
      process.env.NODE_ENV === "production"
        ? "https://cs373-backend.fitinnature.me"
        : "http://localhost:8080";

    async function fetchOnce({ signal }) {
      const [field, dirTxt] = (sortBy || "name a-z").split(" "); // "name a-z"
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
        sort: field,
        order: dirTxt?.includes("z-a") ? "desc" : "asc",
      });

      const res = await fetch(`${baseUrl}/api/visitor-centers?${params}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    }

    function isReady(json) {
      const items = json?.items ?? [];
      const tp = json?.total_pages ?? 1;
      const ti = json?.total_items ?? 0;
      return items.length > 0 || ti > 0 || tp > 1;
    }

    async function poll(delayMs = 1000) {
      if (cancelled) return;
      setLoading(true);

      const controller = new AbortController();
      try {
        const json = await fetchOnce({ signal: controller.signal });

        if (isReady(json)) {
          if (cancelled) return;

          const items = json.items || [];
          const tp = json.total_pages || 1;
          const ti = json.total_items || 0;

          setVisitorCenters(items);
          setTotalPages(tp);
          setTotalItems(ti);
          if (page > tp) setPage(tp);
          setLoading(false);
          return; // stop polling
        }
      } catch (e) {
        // Network/server error while backend warms up — keep polling
        // console.debug("centers poll retry:", e);
      }

      // Backoff and retry (cap at 10s)
      const nextDelay = Math.min(10000, Math.floor(delayMs * 1.6));
      timerId = setTimeout(() => poll(nextDelay), nextDelay);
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
        <h1>Visitor Centers</h1>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading visitor centers...</p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total visitor centers:</strong> {totalItems}
              </p>
              <div>
                <label className="me-2">
                  <strong>Sort by:</strong>
                </label>
                <select
                  id="sortBy"
                  value={sortBy}
                  onChange={(e) => { setSortBy(e.target.value); setPage(1); }} // reset page on sort change
                  className="form-select d-inline-block w-auto"
                >
                  <option value="name a-z">Name (A–Z)</option>
                  <option value="name z-a">Name (Z–A)</option>
                </select>
              </div>
            </div>

            <div className="row">
              {visitorCenters.map((vc) => {
                const phone = vc.contactphone && vc.contactphone !== "N/A" ? vc.contactphone : null;
                const email = vc.contactemail && vc.contactemail !== "N/A" ? vc.contactemail : null;

                return (
                  <div key={vc.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title"><strong>Name:</strong> {vc.name}</h5>
                        <ul className="list-unstyled">
                          <li><strong>State:</strong> {vc.state || "N/A"}</li>
                          <li><strong>Location:</strong> {vc.address || "N/A"}</li>
                          <li><strong>Phone Number: </strong>{phone ? <a href={`tel:${phone}`}>{phone}</a> : "N/A"}</li>
                          <li><strong>Email Address: </strong>{email ? <a href={`mailto:${email}`}>{email}</a> : "N/A"}</li>
                        </ul>
                      </div>
                      <div className="card-footer text-center">
                        <Link to={`/models/visitor_centers/instances/${encodeURIComponent(vc.id)}`} className="btn btn-primary">
                          View {vc.name}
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

export default Centers;
