import React, { useContext } from "react";
import { Link } from "react-router-dom";

import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import { GreenSpacesContext } from "../../App";

function Green_Spaces() {
  const { spaces, loading } = useContext(GreenSpacesContext);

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
            <p>
              <strong>Total green spaces: </strong> {spaces.length}
            </p>

            <div className="row">
              {spaces.map((s, index) => (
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
                        to={`./instances/Green_Spaces_Instance${index + 1}`}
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
