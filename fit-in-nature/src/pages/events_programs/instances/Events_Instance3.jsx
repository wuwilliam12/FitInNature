import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Events_Instance3() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Yoga at Pease Park</h1>
        <p>More Info: <Link className="event-link" to="https://www.eventbrite.com/e/yoga-at-pease-park-tickets-1677279360719?aff=ebdssbdestsearch">https://www.eventbrite.com/e/yoga-at-pease-park-tickets-1677279360719?aff=ebdssbdestsearch</Link></p>
        <p>Type: Social, Health</p>
        <p>Date: 10/05/2025</p>
        <p>Address: 2208 Parkway Austin, TX 78703</p>
        <p>Cost: Free</p>
        <p>Events/Programs Host: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance3">Nature Spirit Yoga</Link></p>
        <p>Event Location: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance3">Pease Park</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Events_Instance3;
