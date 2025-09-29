import React from "react";
import { Link, useLocation } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Green_Spaces_Instance3() {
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

export default Green_Spaces_Instance3;
