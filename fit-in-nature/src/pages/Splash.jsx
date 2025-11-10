import React, { useState } from 'react';
import './Splash.scss';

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
      <div className="splash">
        <div className="container-fluid">
          <div className="splash__row row mt-3 g-4 pb-5">
            {/* Carousel Section */}
            <div className="splash__carousel col-sm-7">
              <div id="mainCarousel" className="carousel slide" data-bs-ride="carousel">
                <div className="carousel-inner">
                  <div className="carousel-item active">
                    <div className="carousel-item__grad">
                      <img
                        src="/img/slide1.webp"
                        className="carousel-item__img"
                        alt="First slide"
                      />
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3 className="carousel-caption__title">Discover hidden gems!</h3>
                      <p className="carousel-caption__text">
                        Utilize our database to find the green space for you!
                      </p>
                    </div>
                  </div>

                  <div className="carousel-item">
                    <div className="carousel-item__grad">
                      <img
                        src="/img/slide2.webp"
                        className="carousel-item__img"
                        alt="Second slide"
                      />
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3 className="carousel-caption__title">Reconnect with nature</h3>
                      <p className="carousel-caption__text">Feel the grass between your fingers.</p>
                    </div>
                  </div>

                  <div className="carousel-item">
                    <div className="carousel-item__grad">
                      <img src="/img/slide3.jpg" className="carousel-item__img" alt="Third slide" />
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3 className="carousel-caption__title">Have you seen the trees?</h3>
                      <p className="carousel-caption__text">Greenlight for socialization</p>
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

            {/* Introduction Section */}
            <div className="splash__intro col-sm-5 d-flex align-items-center">
              <div className="splash__intro-container container p-4">
                <h1 className="splash__intro-title">Find your place in a greener life.</h1>
                <p className="splash__intro-text">
                  Discover new opportunities and visitor centers in your places closer to nature!
                </p>
                <a href="/about" className="btn btn-success splash__intro-btn mb-3">
                  Find Out More About Us!
                </a>
              </div>
            </div>
          </div>

          {/* Explore Green Spaces */}
          <a className="splash__green-spaces row" href="/models/green_spaces">
            <div className="col-12 p-0">
              <div className="splash__green-card position-relative">
                <img
                  src="/img/row2.avif"
                  alt="Greener pastures"
                  className="splash__green-img img-fluid w-100"
                  style={{ height: '60vh', objectFit: 'cover' }}
                />
                <div className="splash__green-overlay position-absolute top-0 start-0 w-100 h-100"></div>
                <div className="splash__green-text position-absolute top-50 start-50 translate-middle text-white text-center p-4 rounded">
                  <h1 className="splash__green-title fs-1 fw-bold mb-3">Greener Pastures</h1>
                  <p className="splash__green-subtitle fs-3">
                    Find parks and greenspaces near you.
                  </p>
                  <form onSubmit={handleSearch} className="d-flex mt-2 splash__search-form">
                    <input
                      type="text"
                      className="form-control me-2 splash__search-input"
                      placeholder="Search website..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <button type="submit" className="btn btn-success splash__search-btn">
                      Search
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </a>

          {/* Bottom Cards */}
          <div className="splash__cards row mt-3 g-4 pb-5">
            <div className="col-12 col-md-4 d-flex">
              <a
                href="/models/activities_events"
                className="splash__card card flex-fill text-white position-relative overflow-hidden splash__card--hover"
              >
                <div className="splash__card-grad">
                  <img src="/img/row3-1.webp" alt="Your next event" className="splash__card-img" />
                </div>
                <div className="splash__card-overlay card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                  <h3 className="splash__card-title card-title">Your next event.</h3>
                  <p className="splash__card-text card-text">Attend Events!</p>
                </div>
              </a>
            </div>

            <div className="col-12 col-md-4 d-flex">
              <a
                href="/models/visitor_centers"
                className="splash__card card flex-fill text-white position-relative overflow-hidden splash__card--hover"
              >
                <div className="splash__card-grad">
                  <img src="/img/row3-2.png" alt="Greener pastures" className="splash__card-img" />
                </div>
                <div className="splash__card-overlay card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                  <h3 className="splash__card-title card-title">Find your visitor center.</h3>
                  <p className="splash__card-text card-text">Find and join groups near you!</p>
                </div>
              </a>
            </div>

            <div className="col-12 col-md-4 d-flex">
              <a
                href="/models/visitor_centers"
                className="splash__card card flex-fill text-white position-relative overflow-hidden splash__card--hover"
              >
                <div className="splash__card-grad">
                  <img src="/img/row3-2.png" alt="Greener pastures" className="splash__card-img" />
                </div>
                <div className="splash__card-overlay card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                  <h3 className="splash__card-title card-title">Find your visitor center.</h3>
                  <p className="splash__card-text card-text">Find and join groups near you!</p>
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
