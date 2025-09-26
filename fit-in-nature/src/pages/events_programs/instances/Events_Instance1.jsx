import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Events_Instance1() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Guided Tour of the French Legation</h1>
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
        <p>TODO: include media</p>
      </div>

      <Footer />
    </>
  );
}

export default Events_Instance1;
