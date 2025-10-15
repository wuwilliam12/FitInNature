import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";

function Centers() {
  const [visitorCenters, setVisitorCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  const perPage = 50;

  useEffect(() => {
    const fetchCenters = async () => {
      setLoading(true);
      try {
        const baseUrl =
          process.env.NODE_ENV === "production"
            ? "https://cs373-backend.fitinnature.me"
            : "http://localhost:8080";
        const url = `${baseUrl}/api/visitor-centers?page=${page}&per_page=${perPage}`;
        const res = await fetch(url);
        const json = await res.json();

        setVisitorCenters(json.items || []);
        setTotalPages(json.total_pages || 1);
        setTotalItems(json.total_items || 0);
      } catch (err) {
        console.error("Error fetching visitor centers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCenters();
  }, [page]);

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
            <p>
              <strong>Total visitor centers:</strong>{" "}
              {totalItems}
            </p>

            <div className="row">
              {visitorCenters.map((vc, index) => (
                <div key={index} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <strong>Name:</strong> {vc.name}
                      </h5>
                      <ul className="list-unstyled">
                        <li>
                          <strong>State:</strong> {vc.state || "N/A"}
                        </li>
                        <li>
                          <strong>Location:</strong> {vc.location || "N/A"}
                        </li>
                        <li>
                          <strong>Hours:</strong> {vc.hours || "See website"}
                        </li>
                        <li>
                          <strong>Amenities:</strong> {vc.amenities || "N/A"}
                        </li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`./instances/Centers_Instance${index + 1}`}
                        className="btn btn-primary"
                      >
                        View {vc.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-center align-items-center mt-4">
              <button
                className="btn btn-outline-secondary me-3"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </button>
              <span>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                className="btn btn-outline-secondary ms-3"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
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