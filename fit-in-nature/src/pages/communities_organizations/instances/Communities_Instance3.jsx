import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Communities_Instance3() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Nature Spirit Yoga</h1>
        <p>Contact information: <Link className="community-link" to="https://www.eventbrite.com/o/nature-spirit-yoga-33178725623">https://www.eventbrite.com/o/nature-spirit-yoga-33178725623</Link></p>
        <p>Type: Social, Health</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>Upcoming Events/Programs: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance3">Yoga at Pease Park</Link></p>
        <p>Hosting Spaces: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance3">Pease Park</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance3;
