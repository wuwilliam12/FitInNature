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
        <h1>Name: Drum Community</h1>
        <p>
          Contact information:{" "}
          <Link
            className="community-link"
            to="https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333"
          >
            https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333
          </Link>
        </p>
        <p>Type: Social, Music</p>
        <p>Membership: Open</p>
        <p>Upcoming Involvement: Yes</p>
        <p>
          Upcoming Events/Programs:{" "}
          <Link 
            className="instance-link" 
            to="../models/events_programs/instances/Events_Instance2"
          >
            Weekly Drum Circle at Barton Creek
          </Link>
        </p>
        <p>
          Hosting Spaces:{" "}
          <Link
            className="instance-link"
            to="../models/green_spaces/instances/Green_Spaces_Instance2"
          >
            Barton Creek Greenbelt
          </Link>
        </p>
        <br />
      
        <Media
          showImg={{ display: 'block' }}
          showMap={{ display: 'none' }}
          imgSrc="https://img.evbuc.com/https%3A%2F%2Fcdn.evbuc.com%2Fimages%2F512339149%2F390395706531%2F1%2Foriginal.20220319-202549?w=940&auto=format%2Ccompress&q=75&sharp=10&rect=0%2C245%2C980%2C490&s=eaa4109ffbc6eb8de0eae06ac983ff29"
          mapSrc=""
        />
      </div>

      < Footer/>
    </>
  );
}

export default Communities_Instance2;
