import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import Navigation from "../components/Navigation";
import Footer from "../components/Footer";

// GreenSpace type for reference
// {
//   name: string;
//   address: string;
//   operator: string;
//   city: string;
//   country: string;
// }

function Green_Spaces() {
  const [spaces, setSpaces] = useState([]);

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const response = await fetch(
          "https://api.geoapify.com/v2/places?categories=leisure.park,national_park,entertainment.activity_park&filter=place:5138805de59b6d58c05978c7c3d9be4e3e40f00101f901a2ba010000000000c0020692030641757374696e&limit=3&apiKey=1417ba5127d94f8698ffbf56d8641305"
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
      } catch (error) {
        console.error("Error fetching green spaces:", error);
      }
    };

    fetchSpaces();
  }, []);

  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Green Spaces</h1>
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
                    className="btn btn-primary"
                  >
                    View {s.name}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Green_Spaces;
