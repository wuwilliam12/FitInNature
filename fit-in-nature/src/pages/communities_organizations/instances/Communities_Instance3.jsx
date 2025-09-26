import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Communities_Instance3() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Friends of McKinney Falls</h1>
        <p>
          Contact information:{" "}
          <Link
            className="community-link"
            to="https://tpwd.texas.gov/state-parks/mckinney-falls"
          >
            https://tpwd.texas.gov/state-parks/mckinney-falls
          </Link>
        </p>
        <p>Type: Social, Health</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>
          Upcoming Events/Programs:{" "}
          <Link
            className="instance-link"
            to="../models/events_programs/instances/Events_Instance3"
          >
            Ranger-Led Hike at McKinney Falls
          </Link>
        </p>
        <p>
          Hosting Spaces:{" "}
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

export default Communities_Instance3;
