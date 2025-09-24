import React from "react";
import { Link } from "react-router-dom";

function Splash() {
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
        <h1>Welcome to Fit in Nature</h1>
        <p>This is the splash page of your static React website.</p>
        <p>Use the navigation bar above to explore the site.</p>
      </div>

      <footer className="bg-dark text-light text-center py-3 mt-5">
        <p>Fit in Nature</p>
      </footer>
    </>
  );
}

export default Splash;
