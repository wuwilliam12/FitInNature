import './Universal.css';
import './Splash.css';

import Navigation from "./components/Navigation";
import Footer from "./components/Footer";

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function Splash() {

  return (
    <>
      < Navigation/>

      <div class="back">
        <div className="container-fluid">
          <div className="row mt-3 p-5">
            <div className="col-sm-7">
              {/* Carousel */}
              <div id="mainCarousel" className="carousel slide" data-bs-ride="carousel">
                <div className="carousel-inner">
                  <div className="carousel-item active">
                    <div className="carousel-grad">
                      <img src="/img/slide1.webp" className="carousel-img" alt="First slide"></img>
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3>Discover hidden gems!</h3>
                      <p>Utilize our databse to find the green space for you!</p>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="carousel-grad">
                      <img src="/img/slide2.webp" className="carousel-img" alt="Second slide"></img>
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3>Reconnect with nature</h3>
                      <p>Feel the grass between your fingers.</p>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="carousel-grad">
                      <img src="/img/slide3.jpg" className="carousel-img" alt="Third slide"></img>
                    </div>
                    <div className="carousel-caption d-none d-md-block">
                      <h3>"Have you seen the trees?"</h3>
                      <p>Greenlight for socialization</p>
                    </div>
                  </div>
                </div>
                <button className="carousel-control-prev" type="button" data-bs-target="#mainCarousel" data-bs-slide="prev">
                  <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                  <span className="visually-hidden">Previous</span>
                </button>
                <button className="carousel-control-next" type="button" data-bs-target="#mainCarousel" data-bs-slide="next">
                  <span className="carousel-control-next-icon" aria-hidden="true"></span>
                  <span className="visually-hidden">Next</span>
                </button>
              </div>
            </div>

            {/* Introduction */}
            <div className="col-sm-5 p-2 d-flex align-items-center">
              <div className="container m-5">
                <h1>Find your place in a greener life.</h1>
                <p>Discover new opportunities in your community and places closer to nature!</p>
                <a href="/about" className="btn btn-success about-btn">Find Out More About Us!</a>
              </div>
            </div>
          </div>

          <a className="row" href="/models/green_spaces">
            <div className="col-12 p-0">
              <div className="position-relative">
                <img
                  src="/img/row2.avif"
                  alt="Greener pastures"
                  className="img-fluid w-100"
                  style={{ height: '60vh', objectFit: 'cover' }}
                />

                {/* Gradiented overlay */}
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{
                    backgroundImage: `radial-gradient(
                      circle at center,
                      rgba(34, 34, 34, 0.8),
                      rgba(116, 116, 116, 0),
                      rgba(255, 255, 255, 0.8)
                    )`,
                  }}
                ></div>

                <div className="position-absolute top-50 start-50 translate-middle text-white text-center p-4 rounded">
                  <h1 className="fs-1 fw-bold mb-3" style={{ color: "white" }}>Greener Pastures</h1>
                  <p className="fs-3">Find parks and greenspaces near you.</p>
                </div>
              </div>
            </div>
          </a>

          {/* Bottom Cards */}
          <div className="row mt-3 p-5">
            <div className="col-6 d-flex">
              <a className="card flex-fill" href="/models/events_programs">
                <div className="card-grad">
                  <img src="/img/row3-1.webp" className="card-img" alt="Your next event"></img>
                </div>
                
                <div className="card-img-overlay m-3" style={{color: 'white'}}>
                  <h1>Your next event.</h1>
                  <p className="card-text">Attend Events!</p>
                </div>
              </a>
            </div>

            <div className="col-6 d-flex">
              <a className="card flex-fill" href="/models/communities_organizations">
                <div className="card-grad">
                  <img src="/img/row3-2.png" className="card-img" alt="Greener pastures"></img>
                </div>

                <div className="card-img-overlay m-3" style={{color: 'white'}}>
                  <h1>Find your community.</h1>
                  <p>Find and join groups near you!</p>
                </div>
              </a>
            </div>
          </div>
        </div>

      </div>
      
      < Footer/>
    </>
  );
}

export default Splash;
