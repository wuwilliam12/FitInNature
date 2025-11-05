import React, { useState } from 'react';
import './Universal.css';
import './Splash.css';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function Splash() {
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
      <div className="">
        <div className="container-fluid">
          <div className="row mt-3 g-4 pb-5">
            <div className="col-sm-7">
              <div id="mainCarousel" className="carousel slide" data-bs-ride="carousel">
                <div className="carousel-inner">
                  <div className="carousel-item active">
                    <div className="carousel-grad">
                      <img src="/img/slide1.webp" className="carousel-img" alt="First slide" />
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3>Discover hidden gems!</h3>
                      <p>Utilize our database to find the green space for you!</p>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="carousel-grad">
                      <img src="/img/slide2.webp" className="carousel-img" alt="Second slide" />
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3>Reconnect with nature</h3>
                      <p>Feel the grass between your fingers.</p>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="carousel-grad">
                      <img src="/img/slide3.jpg" className="carousel-img" alt="Third slide" />
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3>Have you seen the trees?</h3>
                      <p>Greenlight for socialization</p>
                    </div>
                  </div>
                </div>

                {/* Carousel controls */}
                <button
                  className="carousel-control-prev"
                  type="button"
                  data-bs-target="#mainCarousel"
                  data-bs-slide="prev"
                >
                  <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                  <span className="visually-hidden">Previous</span>
                </button>
                <button
                  className="carousel-control-next"
                  type="button"
                  data-bs-target="#mainCarousel"
                  data-bs-slide="next"
                >
                  <span className="carousel-control-next-icon" aria-hidden="true"></span>
                  <span className="visually-hidden">Next</span>
                </button>
              </div>
            </div>

            {/* Introduction Section with search */}
            <div className="col-sm-5 d-flex align-items-center">
              <div className="container p-4">
                <h1>Find your place in a greener life.</h1>
                <p>
                  Discover new opportunities and visitor centers in your places closer to nature!
                </p>
                <a href="/about" className="btn btn-success about-btn mb-3">
                  Find Out More About Us!
                </a>

                <form onSubmit={handleSearch} className="d-flex mt-2">
                  <input
                    type="text"
                    className="form-control me-2"
                    placeholder="Search website..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button type="submit" className="btn btn-success">
                    Search
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Explore green spaces */}
          <a className="row" href="/models/green_spaces">
            <div className="col-12 p-0">
              <div className="position-relative">
                <img
                  src="/img/row2.avif"
                  alt="Greener pastures"
                  className="img-fluid w-100"
                  style={{ height: '60vh', objectFit: 'cover' }}
                />
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{
                    backgroundImage: `radial-gradient(
                      circle at center,
                      rgba(41, 41, 41, 0.8),
                      rgba(20, 20, 20, 0),
                      rgba(0, 0, 0, 0.8)
                    )`,
                  }}
                ></div>

                <div className="position-absolute top-50 start-50 translate-middle text-white text-center p-4 rounded">
                  <h1 className="fs-1 fw-bold mb-3" style={{ color: 'white' }}>
                    Greener Pastures
                  </h1>
                  <p className="fs-3">Find parks and greenspaces near you.</p>
                </div>
              </div>
            </div>
          </a>

          {/* Bottom Cards */}
          <div className="row mt-3 g-4 pb-5">
            {/* Card Events */}
            <div className="col-12 col-md-6 d-flex">
              <a
                href="/models/activities_events"
                className="card flex-fill text-white position-relative overflow-hidden card-hover"
              >
                <div className="card-grad">
                  <img src="/img/row3-1.webp" alt="Your next event" />
                </div>
                <div className="card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                  <h2 className="card-title">Your next event.</h2>
                  <p className="card-text">Attend Events!</p>
                </div>
              </a>
            </div>

            {/* Card Visitor Centers */}
            <div className="col-12 col-md-6 d-flex">
              <a
                href="/models/visitor_centers"
                className="card flex-fill text-white position-relative overflow-hidden card-hover"
              >
                <div className="card-grad">
                  <img src="/img/row3-2.png" alt="Greener pastures" />
                </div>
                <div className="card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                  <h2 className="card-title">Find your visitor center.</h2>
                  <p className="card-text">Find and join groups near you!</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Splash;
