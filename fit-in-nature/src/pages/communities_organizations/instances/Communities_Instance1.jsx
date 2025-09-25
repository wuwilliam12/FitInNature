import React from "react";
import { Link } from "react-router-dom";

function Communities_Instance1() {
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
        <h1>Drum Community</h1>
        <p>Contact information: <Link className="community-link" to="https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333">https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333</Link></p>
        <p>Type: Social, Music</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>Upcoming Events/Programs: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance1">Weekly Drum Circle at Barton Springs</Link></p>
        <p>Hosting Spaces: <Link className="instance-link" to="../models/green_spaces/instances/Green_Spaces_Instance1">Barton Springs</Link></p>
        <br />
        <p>TODO: include media</p>
      </div>

      <footer className="bg-dark text-light text-center py-3 mt-5">
        <p>Fit in Nature</p>
      </footer>
    </>
  );
}

export default Communities_Instance1;
