import React, { useState } from 'react';
import './Splash.scss';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function Splash() {
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    window.location.href = `/search?q=${encodeURIComponent(trimmed)}`;
  };

  return (
    <>
      <div className="splash">
        <div className="container-fluid">
          {/* First Row */}
          <div className="container py-5">
            <div className="splash__row row mt-3 g-4 pb-5">
              {/* Carousel Section */}
              <div className="splash__carousel col-sm-7">
                <div id="mainCarousel" className="carousel slide" data-bs-ride="carousel">
                  <div className="carousel-inner">
                    <div className="carousel-item active">
                      <div className="carousel-item__grad">
                        <img
                          src="/img/slide1.jpg"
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
                          src="/img/slide2.jpg"
                          className="carousel-item__img"
                          alt="Second slide"
                        />
                      </div>
                      <div className="carousel-caption d-none d-md-block">
                        <h3 className="carousel-caption__title">Reconnect with nature.</h3>
                        <p className="carousel-caption__text">
                          Feel the grass between your fingers.
                        </p>
                      </div>
                    </div>

                    <div className="carousel-item">
                      <div className="carousel-item__grad">
                        <img
                          src="/img/slide3.jpg"
                          className="carousel-item__img"
                          alt="Third slide"
                        />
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
          </div>

          {/* Search Section */}
          <div className="splash__search-section row py-5">
            <div className="col-12 p-0">
              <div className="splash__search-card position-relative">
                <img
                  src="/img/row2.jpg"
                  alt="Search background"
                  className="splash__search-img img-fluid w-100"
                />
                <div className="splash__search-overlay position-absolute top-0 start-0 w-100 h-100"></div>
                <div className="splash__search-text position-absolute top-50 start-50 translate-middle text-white text-center p-4 rounded">
                  <h1 className="splash__search-title fs-1 mb-3">
                    Start Your Journey Into the Great Outdoors.
                  </h1>
                  <form onSubmit={handleSearch} className="position-relative d-flex mb-4">
                    <input
                      type="text"
                      className="form-control pe-5"
                      placeholder="Search all models..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="btn position-absolute end-0 top-50 translate-middle-y bg-transparent border-0 pe-3"
                      aria-label="Search"
                    >
                      <i className="fas fa-search text-secondary"></i>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Cards */}
          <div className="container py-5">
            <div className="splash__cards row mt-4 g-4 pb-5 px-5">
              <div className="col-12 col-lg-4 d-flex">
                <a
                  href="/models/green_spaces"
                  className="splash__card card flex-fill text-white position-relative overflow-hidden splash__card--hover"
                >
                  <div className="splash__card-grad">
                    <img
                      src="/img/row3-1.jpg"
                      alt="Greener pastures"
                      className="splash__card-img"
                    />
                  </div>
                  <div className="splash__card-overlay card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                    <h2 className="splash__card-title card-title">Greener pastures.</h2>
                    <p className="splash__card-text card-text">
                      Relax, explore, and reconnect with nature.
                    </p>
                  </div>
                </a>
              </div>

              <div className="col-12 col-lg-4 d-flex">
                <a
                  href="/models/visitor_centers"
                  className="splash__card card flex-fill text-white position-relative overflow-hidden splash__card--hover"
                >
                  <div className="splash__card-grad">
                    <img
                      src="/img/row3-2.jpg"
                      alt="Greener pastures"
                      className="splash__card-img"
                    />
                  </div>
                  <div className="splash__card-overlay card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                    <h2 className="splash__card-title card-title">Find visitor centers.</h2>
                    <p className="splash__card-text card-text">
                      Everything you need to plan your trip to the park.
                    </p>
                  </div>
                </a>
              </div>

              <div className="col-12 col-lg-4 d-flex">
                <a
                  href="/models/activities_events"
                  className="splash__card card flex-fill text-white position-relative overflow-hidden splash__card--hover"
                >
                  <div className="splash__card-grad">
                    <img src="/img/row3-3.jpg" alt="Your next event" className="splash__card-img" />
                  </div>
                  <div className="splash__card-overlay card-img-overlay d-flex flex-column justify-content-start align-items-start p-4">
                    <h2 className="splash__card-title card-title">Your next event.</h2>
                    <p className="splash__card-text card-text">Attend Events!</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Splash;
