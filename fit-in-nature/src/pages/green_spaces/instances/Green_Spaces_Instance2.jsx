import React from "react";
import { Link, useLocation } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Green_Spaces_Instance2() {
  const location = useLocation();
  const space = location.state?.space;

  return (
    <>
      <Navigation />

      <div className="container py-5">
        {space ? (
          <>
            <h1>{space.name}</h1>
            <p><strong>Address:</strong> {space.address}</p>
            <p><strong>Operator:</strong> {space.operator}</p>
            <p><strong>County:</strong> {space.county}</p>
            <p><strong>Coordinates:</strong> {space.coordinates}</p>

            <p>
              Local Communities/Organizations:{" "}
              <Link
                className="instance-link"
                to="../models/communities_organizations/instances/Communities_Instance2"
              >
                Drum Community
              </Link>
            </p>
            <p>
              Upcoming Events:{" "}
              <Link
                className="instance-link"
                to="../models/events_programs/instances/Events_Instance2"
              >
                Weekly Drum Circle at Barton Creek
              </Link>
            </p>

            <br />
            <p>TODO: fill in missing info</p>
            <p>TODO: include media</p>
          </>
        ) : (
          <p>
            No data passed. Go back to{" "}
            <Link to="/models/green_spaces">Green Spaces</Link>.
          </p>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Green_Spaces_Instance2;
