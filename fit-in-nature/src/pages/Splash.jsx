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

      <div class="body">
        <div class="container-fluid">
          <div class="row">
            <div class="col-sm-8">
              {/* Carousel */}
              <div id="mainCarousel" class="carousel slide" data-bs-ride="carousel">
                <div class="carousel-inner">
                  <div class="carousel-item active">
                    <img src="/img/slide1.webp" class="d-block w-100 rounded img-fluid" alt="First slide"></img>
                    <div class="carousel-caption d-none d-md-block">
                      <h3>First slide label</h3>
                      <p>Nulla vitae elit libero, a pharetra augue mollis interdum.</p>
                    </div>
                  </div>
                  <div class="carousel-item">
                    <img src="/img/slide2.webp" class="d-block w-100 rounded img-fluid" alt="Second slide"></img>
                    <div class="carousel-caption d-none d-md-block">
                      <h3>Second slide label</h3>
                      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                    </div>
                  </div>
                  <div class="carousel-item">
                    <img src="/img/slide3.jpg" class="d-block w-100 rounded img-fluid" alt="Third slide"></img>
                    <div class="carousel-caption d-none d-md-block">
                      <h3>Third slide label</h3>
                      <p>Praesent commodo cursus magna, vel scelerisque nisl c.</p>
                    </div>
                  </div>
                </div>
                <button class="carousel-control-prev" type="button" data-bs-target="#mainCarousel" data-bs-slide="prev">
                  <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                  <span class="visually-hidden">Previous</span>
                </button>
                <button class="carousel-control-next" type="button" data-bs-target="#mainCarousel" data-bs-slide="next">
                  <span class="carousel-control-next-icon" aria-hidden="true"></span>
                  <span class="visually-hidden">Next</span>
                </button>
              </div>
            </div>

            {/* Introduction */}
            <div class="col-sm-4 p-2">
              <div class="container">
                <h1>Find your place in a greener life.</h1>
                <p>Discover new opportunities in your community and places closer to nature!</p>
                <a href="/about" class="btn btn-success about-btn">Find Out More About Us!</a>
              </div>
            </div>
          </div>

          <div class="row">
            <div class="card text-bg-dark">
              <img src="/img/row2.avif" class="card-img" alt="Greener pastures"></img>
              <div class="card-img-overlay">
                <h1 class="card-title">Greener pastures</h1>
                <p class="card-text">Find parks and greenspaces near you.</p>
              </div>
            </div>
          </div>

          <div class="row">
            <div class="col">
              <div class="card text-bg-dark">
                <img src="/img/row2.avif" class="card-img" alt="Your next event"></img>
                <div class="card-img-overlay">
                  <h1 class="card-title">Your next event.</h1>
                  <p class="card-text">Attend Events!</p>
                </div>
              </div>
            </div>

            <div class="col">
              <div class="card text-bg-dark">
                <img src="/img/row2.avif" class="card-img" alt="Greener pastures"></img>
                <div class="card-img-overlay">
                  <h1 class="card-title">Find your community.</h1>
                  <p class="card-text">Find and join groups near you!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      < Footer/>
    </>
  );
}

export default Splash;
