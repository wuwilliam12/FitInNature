import React from "react";
import { Link, useLocation } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Green_Spaces_Instance2() {
  const location = useLocation();
  const space = location.state?.space;

  return (
    <>
      <Navigation />

      <div className="container py-5">
        {space ? (
          <>
            <h1>{space.name}</h1>
            <p><strong>Address:</strong> {space.address}</p>
            <p><strong>Operator:</strong> {space.operator}</p>
            <p><strong>County:</strong> {space.county}</p>
            <p><strong>Coordinates:</strong> {space.coordinates}</p>

            <p>
              Local Communities/Organizations:{" "}
              <Link
                className="instance-link"
                to="../models/communities_organizations/instances/Communities_Instance2"
              >
                Drum Community
              </Link>
            </p>
            <p>
              Upcoming Events:{" "}
              <Link
                className="instance-link"
                to="../models/events_programs/instances/Events_Instance2"
              >
                Weekly Drum Circle at Barton Creek
              </Link>
            </p>

            <br />
            
            <Media
              showImg={{ display: 'block' }}
              showMap={{ display: 'block' }}
              imgSrc="https://assets.simpleviewinc.com/simpleview/image/upload/c_limit,q_75,w_1200/v1/crm/austin/Barton-Creek-Green-belt_Austin-Parks-and-Recreation-Department-5--6c2cc4dfa6c4701_6c2cc7c8-c93e-66f1-7dcada42018bbc7c.jpg"
              mapSrc="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3446.5157207231696!2d-97.79929092530756!3d30.25088377482034!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzDCsDE1JzAzLjIiTiA5N8KwNDcnNDguMiJX!5e0!3m2!1sen!2sus!4v1759181711687!5m2!1sen!2sus"
            />
          </>
        ) : (
          <p>
            No data passed. Go back to{" "}
            <Link to="/models/green_spaces">Green Spaces</Link>.
          </p>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Green_Spaces_Instance2;
