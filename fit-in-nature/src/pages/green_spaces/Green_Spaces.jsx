import React from "react";
import { Link } from "react-router-dom";

function Green_Spaces() {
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
        <h1>...</h1>
        <p>...</p>
        <p>...</p>
        <p><Link className="instance-link" to="./instances/Green_Spaces_Instance1">Green_Spaces_Instance1</Link></p>
        <p><Link className="instance-link" to="./instances/Green_Spaces_Instance2">Green_Spaces_Instance2</Link></p>
        <p><Link className="instance-link" to="./instances/Green_Spaces_Instance3">Green_Spaces_Instance3</Link></p>
      </div>

      <footer className="bg-dark text-light text-center py-3 mt-5">
        <p>Fit in Nature</p>
      </footer>
    </>
  );
}

export default Green_Spaces;
