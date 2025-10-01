import React, { useContext } from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";
import { GreenSpacesContext } from "../../../App";

function Green_Spaces_Instance3() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const space = spaces[2]; 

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
                to="https://tpwd.texas.gov/state-parks/mckinney-falls"
              >
                https://tpwd.texas.gov/state-parks/mckinney-falls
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
                to="../models/communities_organizations/instances/Communities_Instance3"
              >
                Friends of McKinney Falls
              </Link>
            </p>
            <p>
              Upcoming Events:{" "}
              <Link
                className="instance-link"
                to="../models/events_programs/instances/Events_Instance3"
              >
                Ranger-Led Hike at McKinney Falls
              </Link>
            </p>

            <br />
            <Media
              showImg={{ display: 'block' }}
              showMap={{ display: 'block' }}
              imgSrc="https://tpwd.texas.gov/state-parks/mckinney-falls/gallery/upper-falls.png"
              mapSrc="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3448.866419639797!2d-97.72603992531073!3d30.183809574853615!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzDCsDExJzAxLjciTiA5N8KwNDMnMjQuNSJX!5e0!3m2!1sen!2sus!4v1759181768968!5m2!1sen!2sus"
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

export default Green_Spaces_Instance3;
