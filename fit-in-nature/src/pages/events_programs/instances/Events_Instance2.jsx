import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Events_Instance2() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Weekly Drum Circle at Barton Creek</h1>
        <p>More Info: <Link className="event-link" to="https://www.eventbrite.com/e/weekly-drum-circle-barton-springs-tickets-634425723417?aff=ebdssbdestsearch">https://www.eventbrite.com/e/weekly-drum-circle-barton-springs-tickets-634425723417?aff=ebdssbdestsearch</Link></p>
        <p>Type: Social, Music</p>
        <p>Date: 10/05/2025</p>
        <p>Address: 1000 Azie Morton Road Austin, TX 78704</p>
        <p>Cost: Free</p>
        <p>Events/Programs Host: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance1">Drum Community</Link></p>
        <p>Event Location: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance1">Barton Creek Greenbelt</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      <Footer />
    </>
  );
}

export default Events_Instance2;
