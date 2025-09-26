import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Communities_Instance2() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Gevity Club</h1>
        <p>Contact information: <Link className="community-link" to="https://www.eventbrite.com/o/gevityclub-44994893833">https://www.eventbrite.com/o/gevityclub-44994893833</Link></p>
        <p>Type: Social, Health</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>Upcoming Events/Programs: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance2">Yoga & Watercoloring at Mueller Park</Link></p>
        <p>Hosting Spaces: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance2">Mueller Park</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance2;
