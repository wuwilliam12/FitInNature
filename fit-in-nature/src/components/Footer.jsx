import React from 'react';
import './Footer.scss';
import { Link } from 'react-router-dom';

function DropdownNavigationLinks() {
  return (
    <div className="footer__links d-flex flex-column">
      <Link className="footer__link mb-1" to="/about">
        About
      </Link>
      <Link className="footer__link mb-1" to="/models/green_spaces">
        Green Spaces
      </Link>
      <Link className="footer__link mb-1" to="/models/visitor_centers">
        Visitor Centers
      </Link>
      <Link className="footer__link mb-1" to="/models/activities_events">
        Activities / Events
      </Link>
    </div>
  );
}

function Footer() {
  return (
    <>
      <footer className="footer text-center text-md-start py-4 border-top pt-5">
        <div className="container">
          <div className="row align-items-start gy-3 g-5">
            {/* Logo column */}
            <div className="col-12 col-md-5 d-flex flex-column align-items-center align-items-md-start">
              <div className="d-flex align-items-center mb-2">
                <img
                  src="/logo.png"
                  width="40"
                  height="40"
                  alt="Logo"
                  className="footer__logo me-2"
                />
                <img
                  src="/FitInNature.png"
                  width="150"
                  height="40"
                  alt="Fit In Nature"
                  className="footer__logo-text"
                />
              </div>
              <p className="pt-1">
                FitInNature helps you explore parks, green spaces, and activities that connect
                wellness with the outdoors.
              </p>
            </div>

            {/* About column */}
            <section className="col-12 col-md-4">
              <h5 className="fw-bold mb-2">About FitInNature</h5>
              <p>
                Our mission is to promote active, healthy lifestyles through nature engagement for
                everyone.
              </p>
            </section>

            {/* Navigation column */}
            <nav className="col-12 col-md-3">
              {/* Collapsed dropdown on small screens */}
              <div className="d-md-none">
                <button
                  className="footer__links-button btn btn-outline-primary w-100 mb-2"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#footerNav"
                  aria-expanded="false"
                  aria-controls="footerNav"
                >
                  Explore Links
                </button>
                <div className="collapse" id="footerNav">
                  <DropdownNavigationLinks />
                </div>
              </div>

              <div className="d-none d-md-block">
                <h5 className="fw-bold mb-2">Explore</h5>
                <DropdownNavigationLinks />
              </div>
            </nav>
          </div>

          {/* Copyright row */}
          <div className="d-flex align-items-center border-top mt-4 pt-3 flex-wrap">
            <p className="footer__brand mb-0 me-auto fw-semibold">FitInNature.me</p>
            <p className="footer__copyright mb-0">
              &copy; {new Date().getFullYear()} FitInNature. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default Footer;
