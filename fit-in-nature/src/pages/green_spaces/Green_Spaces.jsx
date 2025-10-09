import React, { useContext, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import { GreenSpacesContext } from "../../App";

function Green_Spaces() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const [sortBy, setSortBy] = useState("name");

  const sortedSpaces = useMemo(() => {
    const sorted = [...spaces].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "county") return a.county.localeCompare(b.county);
      if (sortBy === "operator") return a.operator.localeCompare(b.operator);
      return 0;
    });
    return sorted;
  }, [spaces, sortBy]);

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
            <p>Loading green spaces...</p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total green spaces:</strong> {sortedSpaces.length}
              </p>

              <div>
                <label className="me-2"><strong>Sort by:</strong></label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="name">Name (A–Z)</option>
                  <option value="county">County (A–Z)</option>
                  <option value="operator">Operator (A–Z)</option>
                </select>
              </div>
            </div>

            <div className="row">
              {sortedSpaces.map((s, index) => (
                <div key={index} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <strong>Name:</strong> {s.name}
                      </h5>
                      <ul className="list-unstyled">
                        <li><strong>Type:</strong> {s.type}</li>
                        <li><strong>Address:</strong> {s.address}</li>
                        <li><strong>Operator:</strong> {s.operator}</li>
                        <li><strong>County:</strong> {s.county}</li>
                        <li><strong>Coordinates:</strong> {s.coordinates}</li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                    <Link
                      to={`/models/green_spaces/instances/${encodeURIComponent(s.name)}`}
                      className="btn btn-primary"
                    >
                      View {s.name}
                    </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Green_Spaces;