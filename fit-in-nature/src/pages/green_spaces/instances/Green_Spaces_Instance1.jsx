import React from "react";
import { Link, useLocation } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Green_Spaces_Instance1() {
  const location = useLocation();
  const space = location.state?.space;
  /* test */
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
              <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance1">
                French Legation Friends
              </Link>
            </p>
            <p>
              Upcoming Events:{" "}
              <Link className="instance-link" to="../models/events_programs/instances/Events_Instance1">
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
          <p>No data passed. Go back to <Link to="/models/green_spaces">Green Spaces</Link>.</p>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Green_Spaces_Instance1;
