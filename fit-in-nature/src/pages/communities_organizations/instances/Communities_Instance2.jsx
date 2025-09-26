import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Communities_Instance2() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Drum Community</h1>
        <p>Contact information: <Link className="community-link" to="https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333">https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333</Link></p>
        <p>Type: Social, Music</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>Upcoming Events/Programs: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance1">Weekly Drum Circle at Barton Creek</Link></p>
        <p>Hosting Spaces: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance1">Barton Creek Greenbelt</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance2;
