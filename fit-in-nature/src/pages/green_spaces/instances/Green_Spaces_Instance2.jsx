import React from "react";
import { Link } from "react-router-dom";

function Green_Spaces_Instance2() {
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
        <h1>Mueller Park</h1>
        <p>Type: Park</p>
        <p>City/Address: 4550 Mueller Blvd, Austin, TX 78723</p>
        <p>Proximity: ...</p>
        <p>Size: ...</p>
        <p>Local Communities/Organizations: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance2">Gevity Club</Link></p>
        <p>Upcoming Events: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance2">Yoga & Watercoloring at Mueller Park</Link></p>
        <br />
        <p>TODO: fill in missing info</p>
        <p>TODO: include media</p>
      </div>

      <footer className="bg-dark text-light text-center py-3 mt-5">
        <p>Fit in Nature</p>
      </footer>
    </>
  );
}

export default Green_Spaces_Instance2;
