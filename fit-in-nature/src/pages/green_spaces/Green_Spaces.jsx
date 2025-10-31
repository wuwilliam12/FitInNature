import { Link } from "react-router-dom";
import { useLoader } from "../utils/useLoader";
import { useState, useEffect } from "react";
import { US_STATE_ABBRS, GS_DESIGNATIONS } from "../../contants";
import Highlighter from "../components/Highlighter";
import ModelControls from "../components/ModelControls";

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
          <ModelControls
            model="green-spaces"
            totalLabel="Total green spaces:"
            totalItems={totalItems}
            sort={sort} setSort={setSort}
            order={order} setOrder={setOrder}
            searchTerm={searchTerm} setSearchTerm={setSearchTerm}
            zip={zip} setZip={setZip}
            setFd={setFd}
            setCostFilter={setCostFilter}
            setTodayFilter={setTodayFilter}
            setContactsFilter={() => {}}
            modelOptions={{ states: US_STATE_ABBRS, designations: GS_DESIGNATIONS }}
            initialCost={costFilter}
            initialToday={todayFilter}
            initialContacts=""
          />

          {/* Grid */}
          <div className="row mt-5">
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
