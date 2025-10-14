import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Communities_Instance3() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Yosemite Valley Visitor Center</h1>
        <p><strong>State:</strong> CA</p>
        <p><strong>Location:</strong> Yosemite National Park</p>
        <p><strong>Hours:</strong> 9 AM - 5 PM</p>
        <p><strong>Amenities:</strong> Information, Maps, Exhibits, Cafe</p>
        <p>
          <strong>Related Activities:</strong>{" "}
          <Link
            className="instance-link"
            to="../../events_programs/instances/Events_Instance3"
          >
            Valley Floor Walking Tour
          </Link>
        </p>
        <p>
          <strong>Nearby Green Spaces:</strong>{" "}
          <Link
            className="instance-link"
            to="../../green_spaces/instances/Green_Space_Instance"
          >
            Yosemite National Park
          </Link>
        </p>
        <br />
        <Media
          showImg={{ display: 'block' }}
          showMap={{ display: 'none' }}
          imgSrc="https://www.nps.gov/yose/planyourvisit/images/Yosemite-Valley-Visitor-Center.jpg"
          mapSrc=""
        />
      </div>

      <Footer />
    </>
  );
}

export default Communities_Instance3;
