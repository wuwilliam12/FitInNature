import React, { useState } from 'react';
import './Navigation.scss';

import { Link } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

function NavLinksScrollable() {
  return (
    <div
      className="d-flex flex-row gap-3 overflow-auto px-2 py-2"
      style={{
        whiteSpace: 'nowrap',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      {/* Hide scrollbar for Webkit browsers */}
      <style>
        {`
          div::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>

      <Link className="nav-link flex-shrink-0" to="/about">
        About
      </Link>
      <Link className="nav-link flex-shrink-0" to="/models/green_spaces">
        Green Spaces
      </Link>
      <Link className="nav-link flex-shrink-0" to="/models/visitor_centers">
        Visitor Centers
      </Link>
      <Link className="nav-link flex-shrink-0" to="/models/activities_events">
        Activities/Events
      </Link>
    </div>
  );
}

function SearchBar({ query, setQuery, handleSearch }) {
  return (
    <form onSubmit={handleSearch} className="d-flex align-items-center">
      <input
        type="text"
        className="form-control me-2"
        placeholder="Search website..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ maxWidth: '220px' }}
      />
      <button type="submit" className="btn btn-success d-none">
        Search
      </button>
    </form>
  );
}

function ProfileButton({ user }) {
  return user ? (
    <Link className="btn btn-primary btn-md rounded-pill ms-2" to="/profile">
      Profile
    </Link>
  ) : (
    <Link
      className="btn btn-outline-primary btn-md rounded-pill ms-2"
      to="/login"
      style={{
        '--bs-btn-color': 'var(--color-text-dark)',
        '--bs-btn-border-color': 'var(--color-text-dark)',
        '--bs-btn-hover-color': '#000',
        '--bs-btn-hover-bg': 'var(--color-text-light)',
        '--bs-btn-hover-border-color': 'var(--color-text-light)',
      }}
    >
      Login
    </Link>
  );
}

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
    <nav className="navbar border-bottom flex-column">
      {/* Top Row (icon, search bar, profile) */}
      <div className="container d-flex justify-content-between align-items-center py-2">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img src="/logo.png" width="40" height="40" alt="Logo" className="p-1" />
          <img src="/FitInNature.png" width="150" height="40" alt="Fit In Nature" className="p-1" />
        </Link>

        <div className="d-flex align-items-center">
          <SearchBar query={query} setQuery={setQuery} handleSearch={handleSearch} />
          <ProfileButton user={user} />
        </div>
      </div>

      {/* Scrollable Nav Row for pages */}
      <div className="border-top w-100">
        <NavLinksScrollable />
      </div>
    </nav>
  );
}

export default Navigation;
