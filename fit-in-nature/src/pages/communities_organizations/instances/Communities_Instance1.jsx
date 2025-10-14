import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Communities_Instance1() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Yellowstone Visitor Center</h1>
        <p><strong>State:</strong> WY</p>
        <p><strong>Location:</strong> Yellowstone National Park</p>
        <p><strong>Hours:</strong> 9 AM - 5 PM</p>
        <p><strong>Amenities:</strong> Information, Maps, Exhibits</p>
        <p>
          <strong>Related Activities:</strong>{" "}
          <Link 
            className="instance-link" 
            to="../../events_programs/instances/Events_Instance1"
          >
            Wildlife Viewing Tour
          </Link>
        </p>
        <p>
          <strong>Nearby Green Spaces:</strong>{" "}
          <Link 
            className="instance-link" 
            to="../../green_spaces/instances/Green_Space_Instance"
          >
            Yellowstone National Park
          </Link>
        </p>
        <br />

        <Media
          showImg={{ display: 'block' }}
          showMap={{ display: 'none' }}
          imgSrc="https://www.nps.gov/common/uploads/structured_data/3C7B45AE-1DD8-B71B-0B7EE131C7DFC2F5.jpg"
          mapSrc=""
        />
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance1;
