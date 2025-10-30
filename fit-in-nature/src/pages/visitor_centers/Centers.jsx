import { Link } from "react-router-dom";
import { useLoader } from "../utils/useLoader";
import { useState } from "react";

function Centers() {
  const {
    instances: centers,
    loading,
    sort, setSort,
    order, setOrder,
    zip, setZip,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({ model: "visitor-centers" });

  const [searchTerm, setSearchTerm] = useState("");

  return (
    <>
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
            <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total visitor centers:</strong> {totalItems}
              </p>

              <div className="d-flex flex-wrap align-items-center">
                <label className="me-2">
                  <strong>Sort by:</strong>
                </label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }} 
                  className="form-select d-inline-block w-auto"
                >
                  <option value="name">Name</option>
                  <option value="state">State</option>
                  <option value="proximity">Proximity</option>
                </select>

                <label className="ms-3 me-2">
                  <strong>Order:</strong>
                </label>
                <button onClick={() => setOrder(order === "desc" ? "asc" : "desc")}>
                      {order === "desc" ? "Z-A" : "A-Z"}
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <div className="d-flex justify-content-front align-items-center ">
                {/* Search input */}
                  <input
                    type="text"
                    placeholder="Search by name..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                    className="d-flex justify-content-front form-control me-3 w-auto"
                  />
              </div>

              <div className="d-flex justify-content-end align-items-center ">
                <label htmlFor="zip" className="me-2">ZIP Code:</label>
                <input 
                  id="zip"
                  type="text"
                  inputMode="numeric"
                  pattern="\\d{5}"
                  placeholder={zip}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target.value.length === 5) {
                      setZip(e.target.value); localStorage.setItem("userZip", e.target.value); setPage(1); 
                    }
                  }}
                  className="border rounded px-2 py-1 form-control w-25 me-3"
                />

                {/* <FiltersDropdown filters={filters} onChange={setFilters} /> */}
                {/* <div className="mt-3">Query string for API: <code>?{qs}</code></div> */}
              </div>
            </div>

            {/* Grid */}
            <div className="row">
              {centers.filter((vc) =>
                vc.name.toLowerCase().includes(searchTerm.toLowerCase())
              ).length < 1 && (
                <p>No visitor centers found matching your search</p>
              )}

              {centers
                .filter((vc) =>
                  vc.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((vc) => (
                  <div key={vc.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title">
                          <strong>Name:</strong> {vc.name}
                        </h5>
                        <ul className="list-unstyled">
                          <li><strong>State:</strong> {vc.state || "N/A"}</li>
                          <li><strong>Address:</strong> {vc.address || "N/A"}</li>
                          <li>
                            <strong>Phone Number: </strong>
                            {vc.contactphone && vc.contactphone !== "N/A" ? (
                              <a href={`tel:${vc.contactphone}`}>{vc.contactphone}</a>
                            ) : "N/A"}
                          </li>
                          <li>
                            <strong>Email Address: </strong>
                            {vc.contactemail && vc.contactemail !== "N/A" ? (
                              <a href={`mailto:${vc.contactemail}`}>{vc.contactemail}</a>
                            ) : "N/A"}
                          </li>
                        </ul>
                      </div>
                      <div className="card-footer text-center">
                        <Link
                          to={`/models/visitor_centers/instances/${vc.id}`}
                          className="btn btn-primary"
                        >
                          View {vc.name}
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
    </>
  );
}

export default Centers;
