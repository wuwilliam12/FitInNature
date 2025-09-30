import React, { useState } from "react";
import { Link } from "react-router-dom";

import Navigation from "../components/Navigation";
import Footer from "../components/Footer";

function Events() {
  const [events] = useState([
    {
      name: "Guided Tour of the French Legation",
      date: "10/12/2025",
      location: "802 San Marcos St, Austin, TX 78702",
      type: "Historical, Cultural",
      cost: "Free",
    },
    {
      name: "Weekly Drum Circle at Barton Creek",
      date: "10/05/2025",
      location: "1000 Azie Morton Road Austin, TX 78704",
      type: "Social, Music",
      cost: "Free",
    },
    {
      name: "Ranger-Led Hike at McKinney Falls",
      date: "10/19/2025",
      location: "5808 McKinney Falls Pkwy, Austin, TX 78744",
      type: "Social, Health",
      cost: "$10",
    },
  ]);


 return (
   <>
     < Navigation/>

     <div className="container py-5">
       <h1>Programs / Events</h1>
       <p><strong>Total programs/events:</strong> {events.length}</p>
       <div className="row">
         {events.map((e, index) => (
           <div key={index} className="col-md-4 mb-4">
             <div className="card h-100 shadow-sm">
               <div className="card-body">
                 <h5 className="card-title"><strong>Name:</strong> {e.name}</h5>
                 <ul className="list-unstyled">
                   <li><strong>Date:</strong> {e.date}</li>
                   <li><strong>Location:</strong> {e.location}</li>
                   <li><strong>Type:</strong> {e.type}</li>
                   <li><strong>Cost:</strong> {e.cost}</li>
                 </ul>
               </div>
               <div className="card-footer text-center">
                 <Link to={`./instances/Events_Instance${index + 1}`} className="btn btn-primary">
                   View {e.name}
                 </Link>
               </div>
             </div>
           </div>
         ))}
       </div>
     </div>


     < Footer/>
   </>
 );
}


export default Events;