import React, { useState } from 'react';
import './Navigation.scss';
import { Link } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

function NavigationLinksScrollable() {
  return (
    <div className="navigation__links-scrollable">
      <Link className="navigation__link" to="/about">
        About
      </Link>
      <Link className="navigation__link" to="/models/green_spaces">
        Green Spaces
      </Link>
      <Link className="navigation__link" to="/models/visitor_centers">
        Visitor Centers
      </Link>
      <Link className="navigation__link" to="/models/activities_events">
        Activities/Events
      </Link>
      <Link className="navigation__link" to="/visualizations">
        Our Visualizations
      </Link>
      <Link className="navigation__link" to="/developer_visualizations">
        Developer Visualizations
      </Link>
    </div>
  );
}

function SearchBar({ query, setQuery, handleSearch }) {
  return (
    <form
      onSubmit={handleSearch}
      className="navigation__search d-flex align-items-center position-relative"
    >
      <input
        type="text"
        className="navigation__search-input form-control pe-5"
        placeholder="Search website..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button
        type="submit"
        className="navigation__search-btn border-0 bg-transparent position-absolute end-0 top-50 translate-middle-y pe-3"
        aria-label="Search"
      >
        <i className="fas fa-search text-secondary"></i>
      </button>
    </form>
  );
}

function ProfileButton({ user }) {
  return user ? (
    <Link
      className="navigation__profile-button btn btn-primary btn-md rounded-pill ms-2"
      to="/profile"
    >
      Profile
    </Link>
  ) : (
    <Link
      className="navigation__profile-button btn btn-outline-primary btn-md rounded-pill ms-2"
      to="/login"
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
    window.location.href = `/search?q=${encodeURIComponent(trimmed)}`;
  };

  return (
    <>
      <nav className="navigation navbar flex-column py-0">
        <div className="navigation__top-row container d-flex justify-content-between align-items-center py-3">
          <Link className="navigation__brand d-flex align-items-center" to="/">
            <img
              src="/logo.png"
              width="40"
              height="40"
              alt="Logo"
              className="navigation__logo p-1"
            />
            <img
              src="/FitInNature.png"
              width="150"
              height="40"
              alt="Fit In Nature"
              className="navigation__logo-text p-1"
            />
          </Link>

          <div className="navigation__actions d-flex align-items-center py-2">
            <SearchBar query={query} setQuery={setQuery} handleSearch={handleSearch} />
            <ProfileButton user={user} />
          </div>
        </div>

        <div className="navigation__links-container border-top w-100">
          <div className="container">
            <NavigationLinksScrollable />
          </div>
        </div>
      </nav>
    </>
  );
}

export default Navigation;
