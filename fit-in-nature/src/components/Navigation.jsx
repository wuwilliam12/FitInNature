import React, { useState } from 'react';
import './Navigation.css';

import { Link } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

function Navigation() {
  const { user } = useUser();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      window.location.href = `/search?q=${encodeURIComponent(trimmed)}`;
    }
  };

  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg">
        <div className="container">
          <Link className="navbar-brand" to="/">
            <img
              src="/logo.png"
              width="40"
              height="40"
              alt=""
              className="d-inline-block align-top p-1"
            ></img>
            <img
              src="/FitInNature.png"
              width="150"
              height="40"
              alt=""
              className="d-inline-block align-top p-1"
            ></img>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">
              {/* Links to pages */}
              <li className="nav-item">
                <Link className="nav-link" to="/about">
                  About
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/models/green_spaces">
                  Green Spaces
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/models/visitor_centers">
                  Visitor Centers
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/models/activities_events">
                  Activities/Events
                </Link>
              </li>

              {/* Search bar (links to general serach page) */}
              <li className="nav-item">
                <form onSubmit={handleSearch} className="d-flex mt-2">
                  <input
                    type="text"
                    className="form-control me-2"
                    placeholder="Search website..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button type="submit" className="btn btn-success" style={{ display: 'none' }}>
                    Search
                  </button>
                </form>
              </li>

              {/* Profile */}
              <li className="nav-item">
                {user ? (
                  <Link className="btn btn-primary btn-md rounded-pill ms-2" to="/profile">
                    Profile
                  </Link>
                ) : (
                  <Link
                    className="btn btn-outline-primary btn-md rounded-pill ms-2"
                    to="/login"
                    style={{
                      // outline color + text
                      '--bs-btn-color': 'var(--color-deep-charcoal)',
                      '--bs-btn-border-color': 'var(--color-deep-charcoal)',
                      // hover/active
                      '--bs-btn-hover-color': '#000',
                      '--bs-btn-hover-bg': 'var(--color-soft-moss)',
                      '--bs-btn-hover-border-color': 'var(--color-soft-moss)',
                      '--bs-btn-active-color': '#000',
                      '--bs-btn-active-bg': 'var(--color-soft-moss)',
                      '--bs-btn-active-border-color': 'var(--color-soft-moss)',
                    }}
                  >
                    Login
                  </Link>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}

export default Navigation;
