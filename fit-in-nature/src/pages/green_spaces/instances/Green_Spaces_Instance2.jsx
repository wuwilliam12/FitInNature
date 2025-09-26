import React from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";

function Green_Spaces_Instance2() {
  return (
    <>
      < Navigation/>

      <div className="container py-5">
        <h1>Mueller Park</h1>
        <p>Type: Park</p>
        <p>City/Address: 4550 Mueller Blvd, Austin, TX 78723</p>
        <p>Proximity: ...</p>
        <p>Size: ...</p>
        <p>Local Communities/Organizations: <Link className="instance-link" to="../models/communities_organizations/instances/Communities_Instance2">Gevity Club</Link></p>
        <p>Upcoming Events: <Link className="instance-link" to="../models/events_programs/instances/Events_Instance2">Yoga & Watercoloring at Mueller Park</Link></p>
        <br />
        <p>TODO: fill in missing info</p>
        <p>TODO: include media</p>
      </div>

      < Footer/>
    </>
  );
}

export default Green_Spaces_Instance2;
