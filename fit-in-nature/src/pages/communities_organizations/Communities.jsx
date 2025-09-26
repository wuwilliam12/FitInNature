import React, { useState } from "react";
import { Link } from "react-router-dom";


function Communities() {
 const [communities] = useState([
   {
     name: "Drum Community",
     type: "Social, Music",
     membership: "Open",
     involvement: "Yes",
     contact: "https://www.eventbrite.com/o/drum-community-events-austin-tx-41021775333",
   },
   {
     name: "Gevity Club",
     type: "Social, Health",
     membership: "Open",
     involvement: "Yes",
     contact: "https://www.eventbrite.com/o/gevityclub-44994893833",
   },
   {
     name: "Nature Spirit Yoga",
     type: "Social, Health",
     membership: "Open",
     involvement: "Yes",
     contact: "https://www.eventbrite.com/o/nature-spirit-yoga-33178725623",
   },
 ]);


 return (
   <>
     <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
       <div className="container">
         <Link className="navbar-brand" to="/">Fit in Nature</Link>
         <button
           className="navbar-toggler"
           type="button"
           data-bs-toggle="collapse"
           data-bs-target="#navbarNav"
         >
           <span className="navbar-toggler-icon"></span>
         </button>


         <div className="collapse navbar-collapse" id="navbarNav">
           <ul className="navbar-nav ms-auto">
             <li className="nav-item">
               <Link className="nav-link" to="/about">About</Link>
             </li>
             <li className="nav-item">
               <Link className="nav-link" to="/models/communities_organizations">Communities/Organizations</Link>
             </li>
             <li className="nav-item">
               <Link className="nav-link" to="/models/green_spaces">Green Spaces</Link>
             </li>
             <li className="nav-item">
               <Link className="nav-link" to="/models/events_programs">Programs/Events</Link>
             </li>
           </ul>
         </div>
       </div>
     </nav>


     <div className="container py-5">
       <h1>Communities / Organizations</h1>
       <p><strong>Total communities:</strong> {communities.length}</p>
       <div className="row">
         {communities.map((c, index) => (
           <div key={index} className="col-md-4 mb-4">
             <div className="card h-100 shadow-sm">
               <div className="card-body">
                 <h5 className="card-title">{c.name}</h5>
                 <ul className="list-unstyled">
                   <li><strong>Type:</strong> {c.type}</li>
                   <li><strong>Membership:</strong> {c.membership}</li>
                   <li><strong>Upcoming Involvements:</strong> {c.involvement}</li>
                   <li><strong>Contact Information:</strong> {c.contact}</li>
                 </ul>
               </div>
               <div className="card-footer text-center">
                 <Link to={`./instances/Communities_Instance${index + 1}`} className="btn btn-primary">
                   View Instance {index + 1}
                 </Link>
               </div>
             </div>
           </div>
         ))}
       </div>
     </div>


     <footer className="bg-dark text-light text-center py-3 mt-5">
       <p>Fit in Nature</p>
     </footer>
   </>
 );
}


export default Communities;