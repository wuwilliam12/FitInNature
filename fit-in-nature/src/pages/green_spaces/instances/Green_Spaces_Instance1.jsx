import React, { useContext } from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";
import { GreenSpacesContext } from "../../../App";

function Green_Spaces_Instance1() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const space = spaces[0]; 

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
                to="https://thc.texas.gov/historic-sites/french-legation"
              >
                https://thc.texas.gov/historic-sites/french-legation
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
                to="../models/communities_organizations/instances/Communities_Instance1"
              >
                French Legation Friends
              </Link>
            </p>
            <p>
              Upcoming Events:{" "}
              <Link
                className="instance-link"
                to="../models/events_programs/instances/Events_Instance1"
              >
                Guided Tour of the French Legation
              </Link>
            </p>

            <br />
            <Media
              showImg={{ display: 'block' }}
              showMap={{ display: 'block' }}
              imgSrc="https://thc.texas.gov/sites/default/files/styles/hero_banner/public/2023-12/French%20Legation_08.jpg?h=74243c3f&itok=WDTR-hCh"
              mapSrc="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3445.953335276125!2d-97.73462212530683!3d30.266910774812352!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzDCsDE2JzAwLjkiTiA5N8KwNDMnNTUuNCJX!5e0!3m2!1sen!2sus!4v1759181411920!5m2!1sen!2sus"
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

export default Green_Spaces_Instance1;
