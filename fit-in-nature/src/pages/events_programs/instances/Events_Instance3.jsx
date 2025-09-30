import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Events_Instance3() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Name: Ranger-Led Hike at McKinney Falls</h1>
        <p>
          More Info:{" "}
          <Link
            className="event-link"
            to="https://tpwd.texas.gov/state-parks/mckinney-falls/park_events"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://tpwd.texas.gov/state-parks/mckinney-falls/park_events
          </Link>
        </p>
        <p>Type: Social, Health</p>
        <p>Date: 10/19/2025</p>
        <p>Address: 5808 McKinney Falls Pkwy, Austin, TX 78744</p>
        <p>Cost: $10</p>
        <p>
          Events/Programs Host:{" "}
          <Link
            className="instance-link"
            to="../models/communities_organizations/instances/Communities_Instance3"
          >
            Friends of McKinney Falls
          </Link>
        </p>
        <p>
          Event Location:{" "}
          <Link
            className="instance-link"
            to="../models/green_spaces/instances/Green_Spaces_Instance3"
          >
            McKinney Falls State Park
          </Link>
        </p>
        <br />
        
        <Media
          showImg={{ display: 'none' }}
          showMap={{ display: 'block' }}
          imgSrc=""
          mapSrc="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3448.9734049117747!2d-97.7245744253109!3d30.18075367485525!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8644b3bf234dd851%3A0xcee05301dfd20758!2s5808%20McKinney%20Falls%20Pkwy%2C%20Austin%2C%20TX%2078744!5e0!3m2!1sen!2sus!4v1759181175555!5m2!1sen!2sus"
        />
      </div>

      <Footer />
    </>
  );
}

export default Events_Instance3;
