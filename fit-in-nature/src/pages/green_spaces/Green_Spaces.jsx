import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import Navigation from "../components/Navigation";
import Footer from "../components/Footer";


function Green_Spaces() {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSpaces = async () => {
      const cacheKey = 'greenSpacesCache';
      const cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

      // Check cache first
      // const cached = localStorage.getItem(cacheKey);
      const cached = false;
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < cacheExpiry) {
          setSpaces(data);
          setLoading(false);
          return;
        }
      }

      try {
        const response = await fetch(
          `https://api.geoapify.com/v2/places?categories=leisure.park,national_park,entertainment.activity_park&filter=place:5138805de59b6d58c05978c7c3d9be4e3e40f00101f901a2ba010000000000c0020692030641757374696e&limit=3&apiKey=${process.env.REACT_APP_API_KEY}`
        );
        const data = await response.json();

        const mapped = data.features.map((f) => ({
          name: f.properties.name || "N/A",
          address: f.properties.formatted || "N/A",
          operator: f.properties.operator || "N/A",
          county: f.properties.county || "N/A",
          coordinates: `${f.properties.lat}, ${f.properties.lon}` || "N/A",
        }));

        setSpaces(mapped);
        setLoading(false);

        // Cache the result
        localStorage.setItem(cacheKey, JSON.stringify({ data: mapped, timestamp: Date.now() }));
      } catch (error) {
        console.error("Error fetching green spaces:", error);
        setLoading(false);
      }
    };

    fetchSpaces();
  }, []);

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
              <strong>Total green spaces: </strong>{" "}
              {spaces.length}
            </p>

            <div className="row">
              {spaces.map((s, index) => (
                <div key={index} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">{s.name}</h5>
                      <ul className="list-unstyled">
                        <li><strong>Address:</strong> {s.address}</li>
                        <li><strong>Operator:</strong> {s.operator}</li>
                        <li><strong>County:</strong> {s.county}</li>
                        <li><strong>Coordinates:</strong> {s.coordinates}</li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`./instances/Green_Spaces_Instance${index + 1}`}
                        state={{ space: s }}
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
