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
        <h1>Name: French Legation Friends</h1>
        <p>
          Contact information:{" "}
          <Link
            className="community-link"
            to="https://www.thestoryoftexas.com/visit/french-legation"
          >
            https://www.thestoryoftexas.com/visit/french-legation
          </Link>
        </p>
        <p>Type: Historical, Social</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>
          Upcoming Events/Programs:{" "}
          <Link 
            className="instance-link" 
            to="../models/events_programs/instances/Events_Instance1"
          >
            Guided Tour of the French Legation
          </Link>
        </p>
        <p>
          Hosting Spaces:{" "}
          <Link 
            className="instance-link" 
            to="../models/green_spaces/instances/Green_Spaces_Instance1"
          >
            French Legation State Historic Site
          </Link>
        </p>
        <br />

        <Media
          showImg={{ display: 'block' }}
          showMap={{ display: 'none' }}
          imgSrc="https://www.thcfriends.org/wp-content/uploads/2023/10/San-Felipe-Ground-Breaking-0623-e1731970181947.jpg"
          mapSrc=""
        />
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance1;
