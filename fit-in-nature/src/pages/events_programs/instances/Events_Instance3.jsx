import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Events_Instance3() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Ranger-Led Hike at McKinney Falls</h1>
        <p>
          More Info:{" "}
          <Link
            className="event-link"
            to="https://tpwd.texas.gov/state-parks/mckinney-falls/park_events"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://tpwd.texas.gov/state-parks/mckinney-falls/park_events
          </Link>
        </p>
        <p>Type: Social, Health</p>
        <p>Date: 10/19/2025</p>
        <p>Address: 5808 McKinney Falls Pkwy, Austin, TX 78744</p>
        <p>Cost: $10</p>
        <p>
          Events/Programs Host:{" "}
          <Link
            className="instance-link"
            to="../models/communities_organizations/instances/Communities_Instance3"
          >
            Friends of McKinney Falls
          </Link>
        </p>
        <p>
          Event Location:{" "}
          <Link
            className="instance-link"
            to="../models/green_spaces/instances/Green_Spaces_Instance3"
          >
            McKinney Falls State Park
          </Link>
        </p>
        <br />
        <p>TODO: include media</p>
      </div>

      <Footer />
    </>
  );
}

export default Events_Instance3;
