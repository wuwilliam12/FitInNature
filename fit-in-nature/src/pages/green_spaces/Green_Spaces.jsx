import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import { GreenSpacesContext } from "../../App";
import WeatherBadge from "../components/weatherBits";

function Green_Spaces() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const [sortBy, setSortBy] = useState("name");
  const [costFilter, setCostFilter] = useState("all");


  const sortedSpaces = useMemo(() => {
    const list = [...spaces].sort((a, b) => a.name.localeCompare(b.name));

    if (costFilter === "all") return list;

    return list.filter((p) => {
      const cost = (p.cost || "").toLowerCase().trim();

      if (costFilter === "free") return cost === "free";
      if (costFilter === "paid") return cost !== "free" && /\d/.test(cost);

      return true;
    });
  }, [spaces, sortBy, costFilter]);
  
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
            <p>Loading parks...</p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total parks:</strong> {sortedSpaces.length}
              </p>

              <div>
                <label className="me-2">
                  <strong>Sort by:</strong>
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="name">Name (A–Z)</option>
                </select>
                <label className="ms-3 me-2"><strong>Cost:</strong></label>
                <select
                  value={costFilter}
                  onChange={(e) => setCostFilter(e.target.value)}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="all">All</option>
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            <div className="row">
              {sortedSpaces.map((p, idx) => {
                const parkSlug = encodeURIComponent(p.name);
                return (
                  <div key={idx} className="col-md-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title">
                          <strong>Name:</strong> {p.name}
                        </h5>
                        {p.location && (
                          <div className="mb-2">
                            <WeatherBadge location={p.location} />
                          </div>
                        )}
                        <ul className="list-unstyled">
                          <li>
                            <strong>Address:</strong> {p.address || "N/A"}
                          </li>
                          <li>
                            <strong>Cost:</strong> {p.cost}
                          </li>
                          <li>
                            <strong>Website:</strong>{" "}
                            {p.url ? (
                              <a href={p.url} target="_blank" rel="noreferrer">
                                {p.url}
                              </a>
                            ) : (
                              "N/A"
                            )}
                          </li>
                          <li>
                            <strong>Contacts:</strong>{" "}
                            {p.contacts?.phone !== "N/A"
                              ? `Phone: ${p.contacts.phone}`
                              : ""}
                            {p.contacts?.email && p.contacts?.email !== "N/A"
                              ? `${p.contacts?.phone !== "N/A" ? " | " : ""}Email: ${p.contacts.email}`
                              : p.contacts?.phone === "N/A"
                                ? "N/A"
                                : ""}
                          </li>
                        </ul>
                      </div>
                      <div className="card-footer text-center">
                        <Link
                          to={`/models/green_spaces/instances/${parkSlug}`}
                          className="btn btn-primary"
                        >
                          View {p.name}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Green_Spaces;
