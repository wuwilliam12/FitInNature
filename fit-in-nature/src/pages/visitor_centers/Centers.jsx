import { Link } from "react-router-dom";
import { useLoader } from "../utils/useLoader";

function Centers() {
  const {
    instances: centers,
    loading,
    sort, setSort,
    order, setOrder,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({ model: "visitor-centers" });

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
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total visitor centers:</strong> {totalItems}
              </p>
              <div>
                <label className="me-2">
                  <strong>Sort by:</strong>
                </label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }} // reset page on sort change
                  className="form-select d-inline-block w-auto"
                >
                  <option value="name">Name</option>
                  <option value="state">State</option>
                </select>

                <label className="ms-3 me-2">
                  <strong>Order:</strong>
                </label>
                <button onClick={() => setOrder(order === "desc" ? "asc" : "desc")}>
                      {order === "desc" ? "Z-A" : "A-Z"}
                </button>
              </div>
            </div>
            

            <div className="row">
              {totalItems < 1 ? <p>No visitor centers found matching your search</p> : ""}
              {centers.map((vc) => {
                return (
                  <div key={vc.id} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title"><strong>Name:</strong> {vc.name}</h5>
                        <ul className="list-unstyled">
                          <li><strong>State:</strong> {vc.state || "N/A"}</li>
                          <li><strong>Address:</strong> {vc.address || "N/A"}</li>
                          <li><strong>Phone Number: </strong>{vc.contactphone !== "N/A" ? <a href={`tel:${vc.contactphone}`}>{vc.contactphone}</a> : "N/A"}</li>
                          <li><strong>Email Address: </strong>{vc.contactemail !== "N/A" ? <a href={`mailto:${vc.contactemail}`}>{vc.contactemail}</a> : "N/A"}</li>
                        </ul>
                      </div>
                      <div className="card-footer text-center">
                        <Link to={`/models/visitor_centers/instances/${vc.id}`} className="btn btn-primary">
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
    </>
  );
}

export default Centers;
