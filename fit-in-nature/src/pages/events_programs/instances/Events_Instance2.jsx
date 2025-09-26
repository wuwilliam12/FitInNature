import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Events_Instance2() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Yoga & Watercoloring at Mueller Park</h1>
        <p>More Info: <Link className="event-link" to="https://www.eventbrite.com/e/yoga-watercoloring-at-mueller-park-tickets-1044476837337?aff=ebdssbdestsearch">https://www.eventbrite.com/e/yoga-watercoloring-at-mueller-park-tickets-1044476837337?aff=ebdssbdestsearch</Link></p>
        <p>Type: Social, Health</p>
        <p>Date: 12/06/2025</p>
        <p>Address: 4550 Mueller Boulevard Austin, TX 78723</p>
        <p>Cost: Free</p>
        <p>Events/Programs Host: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance2">Gevity Club</Link></p>
        <p>Event Location: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance2">Mueller Park</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Events_Instance2;
