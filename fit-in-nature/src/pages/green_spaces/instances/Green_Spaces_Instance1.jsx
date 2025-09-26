import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Green_Spaces_Instance1() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Barton Springs</h1>
        <p>Type: Park</p>
        <p>City/Address: 2131 William Barton Dr, Austin, TX 78746</p>
        <p>Proximity: ...</p>
        <p>Size: ...</p>
        <p>Local Communities/Organizations: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance1">Drum Community</Link></p>
        <p>Upcoming Events: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance1">Weekly Drum Circle at Barton Springs</Link></p>
        <br />
        <p>TODO: fill in missing info</p>
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Green_Spaces_Instance1;
