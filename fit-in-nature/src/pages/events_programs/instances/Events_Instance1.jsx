import React from "react";
import { Link } from "react-router-dom";

function Events_Instance1() {
  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">Fit in Nature</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/models/communities_organizations">Communities/Organizations</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/models/green_spaces">Green Spaces</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/models/events_programs">Programs/Events</Link></li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container py-5">
        <h1>Weekly Drum Circle at Barton Springs</h1>
        <p>More Info: <Link className="event-link" to="https://www.eventbrite.com/e/weekly-drum-circle-barton-springs-tickets-634425723417?aff=ebdssbdestsearch">https://www.eventbrite.com/e/weekly-drum-circle-barton-springs-tickets-634425723417?aff=ebdssbdestsearch</Link></p>
        <p>Type: Social, Music</p>
        <p>Date: 10/05/2025</p>
        <p>Address: 1000 Azie Morton Road Austin, TX 78704</p>
        <p>Cost: Free</p>
        <p>Events/Programs Host: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance1">Drum Community</Link></p>
        <p>Event Location: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance1">Barton Springs</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      <footer className="bg-dark text-light text-center py-3 mt-5">
        <p>Fit in Nature</p>
      </footer>
    </>
  );
}

export default Events_Instance1;
