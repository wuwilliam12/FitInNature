import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Communities_Instance2() {
  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>Grand Canyon Visitor Center</h1>
        <p><strong>State:</strong> AZ</p>
        <p><strong>Location:</strong> Grand Canyon National Park</p>
        <p><strong>Hours:</strong> 8 AM - 6 PM</p>
        <p><strong>Amenities:</strong> Information, Maps, Gift Shop</p>
        <p>
          <strong>Related Activities:</strong>{" "}
          <Link 
            className="instance-link" 
            to="../../events_programs/instances/Events_Instance2"
          >
            Rim-to-Rim Hiking Tour
          </Link>
        </p>
        <p>
          <strong>Nearby Green Spaces:</strong>{" "}
          <Link
            className="instance-link"
            to="../../green_spaces/instances/Green_Space_Instance"
          >
            Grand Canyon National Park
          </Link>
        </p>
        <br />
      
        <Media
          showImg={{ display: 'block' }}
          showMap={{ display: 'none' }}
          imgSrc="https://www.nps.gov/grca/planyourvisit/images/GCVC-building_1.jpg"
          mapSrc=""
        />
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance2;
