import { Link } from "react-router-dom";
import { useLoader } from "../utils/useLoader";
import { useState, useEffect } from "react";
import FiltersDropdown from "../components/FiltersDropdown";
import { US_STATE_ABBRS, GS_DESIGNATIONS } from "../../contants";
import Highlighter from "../components/Highlighter";

function Green_Spaces() {
  const [fd, setFd] = useState({ cost: "", open_today: "", contacts: "", extra: {} });

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const {
    instances: spaces,
    loading,
    sort, setSort,
    order, setOrder,
    costFilter, setCostFilter,
    todayFilter, setTodayFilter,
    zip, setZip,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({
    model: "green-spaces",
    extra: {
      ...fd.extra,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    },
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, setPage]);

  return (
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
          {/* Controls */}
          <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
            <p className="mb-3 mb-md-0">
              <strong>Total green spaces:</strong> {totalItems}
            </p>

            <div className="d-flex flex-wrap align-items-center">
              <label className="me-2"><strong>Sort by:</strong></label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="form-select d-inline-block w-auto"
              >
                <option value="name">Name</option>
                <option value="designation">Designation</option>
                <option value="state">States</option>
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
                model="green-spaces"
                initialCost={costFilter}
                initialToday={todayFilter}
                initialContacts=""
                modelOptions={{ states: US_STATE_ABBRS, designations: GS_DESIGNATIONS }}
                onChange={({ cost, open_today, contacts: _ignored, extra }) => {
                  setFd({ cost, open_today, contacts: "", extra });
                  setCostFilter(cost);
                  setTodayFilter(open_today);
                }}
              />
            </div>
          </div>

          {/* Grid */}
          <div className="row">
            {spaces.length < 1 ? (
              <p>No green spaces found.</p>
            ) : (
              spaces.map((p) => (
                <div key={p.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <Highlighter text={p.name} query={debouncedSearch} strong={true}/>
                      </h5>
                      <ul className="list-unstyled">
                        <li><strong>Designation:</strong>{" "}<Highlighter text={p.designation || "N/A"} query={debouncedSearch} /></li>
                        <li>
                          <strong>Today's Hours:</strong>{" "}
                          <Highlighter text={p.todayshours || "Closed"} query={debouncedSearch} />
                        </li>
                        <li><strong>Proximity: </strong>{(p.proximity || "N/A") + " miles"}</li>
                        <li>
                          <strong>States:</strong>{" "}
                          <Highlighter text={p.state?.replaceAll(",", ", ") || "N/A"} query={debouncedSearch} />
                        </li>
                        <li><strong>Cost:</strong> <Highlighter text={p.cost || "N/A"} query={debouncedSearch} /></li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link to={`/models/green_spaces/instances/${p.id}`} className="btn btn-primary">
                        View {p.name}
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
            <span className="mx-2">
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next ›</button>
            <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>End »</button>
          </div>
        </>
      )}
    </div>
  );
}

export default Green_Spaces;
