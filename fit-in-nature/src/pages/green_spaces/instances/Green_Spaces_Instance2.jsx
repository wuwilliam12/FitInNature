import React, { useContext } from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";
import { GreenSpacesContext } from "../../../App";

function Green_Spaces_Instance2() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const space = spaces[1]; 
  //test

  return (
    <>
      <Navigation />

      <div className="container py-5">
        {loading ? (
          <p>Loading...</p>
        ) : space ? (
          <>
            <h1>Name: {space.name}</h1>
            <p>
              Website:{" "}
              <Link
                className="greenspace-link"
                to="https://www.austintexas.gov/department/barton-creek-greenbelt"
              >
                https://www.austintexas.gov/department/barton-creek-greenbelt
              </Link>
            </p>
            <p>Type: Park</p>
            <p>Address: {space.address}</p>
            <p>Operator: {space.operator}</p>
            <p>County: {space.county}</p>
            <p>Coordinates: {space.coordinates}</p>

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
          <p>No data found. Go back to <Link to="/models/green_spaces">Green Spaces</Link>.</p>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Green_Spaces_Instance2;
