import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function Green_Spaces() {
  const [searchParams, setSearchParams] = useSearchParams();

  const perPage = 15;
  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const initialSort = searchParams.get("sort") || "name a-z";
  const initialCost = searchParams.get("cost") || "all";

  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState(initialSort);
  const [costFilter, setCostFilter] = useState(initialCost);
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

      const [field, dirTxt] = (sortBy || "name a-z").split(" ");
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
        sort: field,
        order: dirTxt?.includes("z-a") ? "desc" : "asc",
        cost: costFilter,
      });

      const res = await fetch(`${baseUrl}/api/green-spaces?${params}`, {signal});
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
          const items = json.items || [];
          const tp = json.total_pages || 1;
          const ti = json.total_items || 0;

          setSpaces(items);
          setTotalPages(tp);
          setTotalItems(ti);
          if (page > tp) setPage(tp);
          setLoading(false);
          return; // stop polling
        }
      } catch (e) {
        // Network/5xx while DB warms up -> keep polling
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
  }, [page, perPage, sortBy, costFilter]);

  return (
    <>
      <div className="container py-5">
        <h1>Green Spaces</h1>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading green spaces...</p>
          </div>
        ) : (
          <>
            {/* controls */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total green spaces:</strong> {totalItems}
              </p>

              <div>
                <label className="me-2"><strong>Sort by:</strong></label>
                <select
                  id="sortBy"
                  value={sortBy}
                  onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="name a-z">Name (A–Z)</option>
                  <option value="name z-a">Name (Z–A)</option>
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

            {/* grid */}
            <div className="row">
              {spaces.map((p) => {
                const phone = p.contactphone && p.contactphone !== "N/A" ? p.contactphone : null;
                const email = p.contactemail && p.contactemail !== "N/A" ? p.contactemail : null;

                return (
                  <div key={p.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title"><strong>Name:</strong> {p.name}</h5>

                        <ul className="list-unstyled">
                          <li><strong>Address:</strong> {p.address || "N/A"}</li>
                          <li><strong>States:</strong> {p.state || "N/A"}</li>
                          <li><strong>Cost:</strong> {p.entrance_fees || "N/A"}</li>
                          <li><strong>Phone Number: </strong>{phone ? <a href={`tel:${phone}`}>{phone}</a> : "N/A"}</li>
                          <li><strong>Email Address: </strong>{email ? <a href={`mailto:${email}`}>{email}</a> : "N/A"}</li>
                        </ul>
                      </div>

                      <div className="card-footer text-center">
                        <Link to={`/models/green_spaces/instances/${p.id}`} className="btn btn-primary">
                          View {p.name}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* pagination */}
            <div className="d-flex justify-content-center align-items-center mt-4 gap-2">
              <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(1)}>
                « Start
              </button>
              <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                ‹ Prev
              </button>
              <span className="mx-2">Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
              <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                Next ›
              </button>
              <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>
                End »
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default Green_Spaces;