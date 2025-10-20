import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import WeatherBadge from "../components/weatherBits";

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
  const [statusMsg, setStatusMsg] = useState(""); // optional: show what's happening

  // keep URL in sync
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    next.set("sort", sortBy);
    next.set("cost", costFilter);
    next.set("per_page", String(perPage));
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, costFilter, perPage]);

  useEffect(() => {
    let cancelled = false;
    const ac = new AbortController();

    async function sleep(ms) {
      return new Promise((r) => setTimeout(r, ms));
    }

    async function fetchOnce() {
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

      const res = await fetch(`${baseUrl}/api/green-spaces?${params}`, {
        signal: ac.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    }

    async function loadWithPolling() {
      setLoading(true);
      setStatusMsg("");

      // backoff schedule (in ms). You can tweak or extend
      const delays = [1000, 2000, 4000, 8000, 12000, 15000, 15000, 15000];
      let attempt = 0;

      while (!cancelled) {
        try {
          const json = await fetchOnce();
          const items = json?.items ?? [];
          const count = json?.total_items ?? items.length ?? 0;

          // if DB is seeded (or any data exists), render and stop loading
          if (count > 0) {
            if (cancelled) return;
            setSpaces(items);
            setTotalPages(json.total_pages || 1);
            setTotalItems(count);

            // if current page > new totalPages (filter change), snap back
            if ((json.total_pages || 1) < page) {
              setPage(Math.max(1, json.total_pages || 1));
            }

            setLoading(false);
            setStatusMsg("");
            return;
          }

          // no items yet -> keep polling
          setStatusMsg("Preparing data on server… (waiting for seed)");
        } catch (e) {
          // network / 5xx / aborted → keep polling unless unmounted
          if (cancelled || ac.signal.aborted) return;
          setStatusMsg("Backend not ready… retrying");
        }

        // wait with backoff
        const wait = delays[Math.min(attempt, delays.length - 1)];
        attempt += 1;
        await sleep(wait);
      }
    }

    loadWithPolling();

    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [page, perPage, sortBy, costFilter]);

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <h1>Green Spaces</h1>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>{statusMsg || "Loading parks..."}</p>
          </div>
        ) : (
          <>
            {/* controls */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total parks:</strong> {totalItems}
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
                const parkSlug = encodeURIComponent(p.name);
                const phone = p.contactphone && p.contactphone !== "N/A" ? p.contactphone : null;
                const email = p.contactemail && p.contactemail !== "N/A" ? p.contactemail : null;

                return (
                  <div key={p.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title"><strong>Name:</strong> {p.name}</h5>

                        {p.location && (
                          <div className="mb-2">
                            <WeatherBadge location={p.location} />
                          </div>
                        )}

                        <ul className="list-unstyled">
                          <li><strong>Address:</strong> {p.address || "N/A"}</li>
                          <li><strong>States:</strong> {p.state || "N/A"}</li>
                          <li><strong>Cost:</strong> {p.entrance_fees || "N/A"}</li>
                          <li><strong>Phone Number: </strong>{phone ? <a href={`tel:${phone}`}>{phone}</a> : "N/A"}</li>
                          <li><strong>Email Address: </strong>{email ? <a href={`mailto:${email}`}>{email}</a> : "N/A"}</li>
                        </ul>
                      </div>

                      <div className="card-footer text-center">
                        <Link to={`/models/green_spaces/instances/${parkSlug}`} className="btn btn-primary">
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
      <Footer />
    </>
  );
}

export default Green_Spaces;
