import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Events_Instance2() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Name: Weekly Drum Circle at Barton Creek</h1>
        <p>
          More Info:{" "}
          <Link
            className="event-link"
            to="https://www.eventbrite.com/e/weekly-drum-circle-barton-springs-tickets-634425723417?aff=ebdssbdestsearch"
          >
            https://www.eventbrite.com/e/weekly-drum-circle-barton-springs-tickets-634425723417?aff=ebdssbdestsearch
          </Link>
        </p>
        <p>Type: Social, Music</p>
        <p>Date: 10/05/2025</p>
        <p>Address: 1000 Azie Morton Road Austin, TX 78704</p>
        <p>Cost: Free</p>
        <p>
          Events/Programs Host:{" "}
          <Link 
            className="instance-link" 
            to="../models/communities_organizations/instances/Communities_Instance2"
          >
            Drum Community
          </Link>
        </p>
        <p>
          Event Location:{" "}
          <Link c
            lassName="instance-link" 
            to="../models/green_spaces/instances/Green_Spaces_Instance2"
          >
            Barton Creek Greenbelt
          </Link>
        </p>
        <br />

        <Media
          showImg={{ display: 'none' }}
          showMap={{ display: 'block' }}
          imgSrc=""
          mapSrc="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3446.1297505808884!2d-97.77203692530702!3d30.26188407481476!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8644b524a3ab6f29%3A0xbbafbb0ca36c33f!2s1000%20Azie%20Morton%20Rd%2C%20Austin%2C%20TX%2078704!5e0!3m2!1sen!2sus!4v1759181062610!5m2!1sen!2sus"
        />
      </div>


      <Footer />
    </>
  );
}

export default Events_Instance2;
