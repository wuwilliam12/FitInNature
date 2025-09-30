import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Events_Instance1() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Name: Guided Tour of the French Legation</h1>
        <p>
          More Info:{" "}
          <Link
            className="event-link"
            to="https://www.thestoryoftexas.com/visit/french-legation"
          >
            https://www.thestoryoftexas.com/visit/french-legation
          </Link>
        </p>
        <p>Type: Historical, Cultural</p>
        <p>Date: 10/12/2025</p>
        <p>Address: 802 San Marcos St, Austin, TX 78702</p>
        <p>Cost: Free</p>
        <p>
          Events/Programs Host:{" "}
          <Link
            className="instance-link"
            to="../models/communities_organizations/instances/Communities_Instance1"
          >
            French Legation Friends
          </Link>
        </p>
        <p>
          Event Location:{" "}
          <Link
            className="instance-link"
            to="../models/green_spaces/instances/Green_Spaces_Instance1"
          >
            French Legation State Historic Site
          </Link>
        </p>
        <br />

        <Media
          showImg={{ display: 'none' }}
          showMap={{ display: 'block' }}
          imgSrc=""
          mapSrc="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6891.8933401844315!2d-97.73462302530676!3d30.267100674812237!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8644b5a5162e6521%3A0xba2aa92915f9dd23!2s802%20San%20Marcos%20St%2C%20Austin%2C%20TX%2078702!5e0!3m2!1sen!2sus!4v1759180935715!5m2!1sen!2sus"
        />
      </div>

      <Footer />
    </>
  );
}

export default Events_Instance1;
