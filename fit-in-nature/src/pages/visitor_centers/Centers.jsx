import { Link } from "react-router-dom";
import { useLoader } from "../utils/useLoader";
import { useState, useMemo, useRef, useEffect } from "react";
import { US_STATE_ABBRS, VC_CANON_AMENITIES } from "../../contants";
import Highlighter from "../components/Highlighter";
import ModelControls from "../components/ModelControls";

function Centers() {
  const [fd, setFd] = useState({ cost: "", open_today: "", contacts: "", extra: {} });

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const {
    instances: centers,
    loading,
    sort, setSort,
    order, setOrder,
    todayFilter, setTodayFilter,
    contactsFilter, setContactsFilter,
    zip, setZip,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({
    model: "visitor-centers",
    extra: {
      ...fd.extra,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    },
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, setPage]);

  const filtersSig = useMemo(
    () => JSON.stringify({ extra: fd.extra, today: todayFilter, contacts: contactsFilter }),
    [fd.extra, contactsFilter, todayFilter]
  );
  const prevFiltersSig = useRef(filtersSig);
  

  useEffect(() => {
    if (prevFiltersSig.current !== filtersSig) {
      prevFiltersSig.current = filtersSig;
      setPage(1);
    }
  }, [filtersSig, setPage]);

  return (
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
          {/* Controls */}
          <ModelControls
            model="visitor-centers"
            totalLabel="Total visitor centers:"
            totalItems={totalItems}
            sort={sort} setSort={setSort}
            order={order} setOrder={setOrder}
            searchTerm={searchTerm} setSearchTerm={setSearchTerm}
            zip={zip} setZip={setZip}
            setFd={setFd}
            setCostFilter={() => {}}           // VC doesn’t use cost
            setTodayFilter={setTodayFilter}
            setContactsFilter={setContactsFilter}
            modelOptions={{ states: US_STATE_ABBRS, amenities: VC_CANON_AMENITIES }}
            initialCost=""
            initialToday={todayFilter}
            initialContacts={contactsFilter}
          />

          {/* Grid */}
          <div className="row mt-5">
            {centers.length < 1 ? (
              <p>No visitor centers found.</p>
            ) : (
              centers.map((c) => (
                <div key={c.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <Highlighter text={c.name} query={debouncedSearch} strong={true}/>
                      </h5>
                      <ul className="list-unstyled">
                        <li><strong>Contact: </strong><Highlighter text={"N/A"} query={debouncedSearch} 
                          contact={true} phone={String(c.contactphone)} email={String(c.contactemail)}
                        /></li>
                        <li>
                          <strong>Today's Hours:</strong>{" "}
                          <Highlighter text={c.todayshours || "Closed"} query={debouncedSearch} />
                        </li>
                        <li><strong>Proximity: </strong>{(c.proximity || "N/A") + " miles"}</li>
                        <li><strong>State:</strong> <Highlighter text={c.state || "N/A"} query={debouncedSearch} /></li>
                        
                        <li><details className="amenities">
                          <summary className="amenities-summary">
                            <strong>Amenities:</strong>{" "}
                            <span className="amenities-preview">
                              <Highlighter
                                text={String(c.filtered_amenities).replaceAll("\n", ", ") || "Other"}
                                query={debouncedSearch}
                              />
                            </span>
                          </summary>
                          <Highlighter
                            text={c.filtered_amenities || "Other"}
                            query={debouncedSearch}
                            pre={true}
                          />
                        </details></li>
                      </ul>

                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`/models/visitor_centers/instances/${c.id}`}
                        className="btn btn-primary"
                      >
                        View {c.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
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
            <span className="mx-2">
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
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
  );
}

export default Centers;
