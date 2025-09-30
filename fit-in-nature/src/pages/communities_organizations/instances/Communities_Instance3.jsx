import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Communities_Instance3() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Name: Friends of McKinney Falls</h1>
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
        <Media
          showImg={{ display: 'block' }}
          showMap={{ display: 'none' }}
          imgSrc="https://www.mckinneyfalls.org/uploads/1/2/5/4/125481372/73275418-527883411337104-7565851244300861440-o.jpg"
          mapSrc=""
        />
      </div>

      <Footer />
    </>
  );
}

export default Communities_Instance3;
