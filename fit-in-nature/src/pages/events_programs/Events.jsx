import React, { useState } from "react";
import { Link } from "react-router-dom";


function Events() {
 const [events] = useState([
   {
     name: "Weekly Drum Circle at Barton Springs",
     date: "10/05/2025",
     location: "1000 Azie Morton Road Austin, TX 78704",
     type: "Social, Music",
     cost: "Free",
   },
   {
     name: "Yoga & Watercoloring at Mueller Park",
     date: "12/06/2025",
     location: "4550 Mueller Boulevard Austin, TX 78723",
     type: "Social, Health",
     cost: "Free",
   },
   {
     name: "Yoga at Pease Park",
     date: "10/05/2025",
     location: "2208 Parkway Austin, TX 78703",
     type: "Social, Health",
     cost: "Free",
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
             <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
             <li className="nav-item"><Link className="nav-link" to="/models/communities_organizations">Communities/Organizations</Link></li>
             <li className="nav-item"><Link className="nav-link" to="/models/green_spaces">Green Spaces</Link></li>
             <li className="nav-item"><Link className="nav-link" to="/models/events_programs">Programs/Events</Link></li>
           </ul>
         </div>
       </div>
     </nav>


     <div className="container py-5">
       <h1>Programs / Events</h1>
       <p><strong>Total programs/events:</strong> {events.length}</p>
       <div className="row">
         {events.map((e, index) => (
           <div key={index} className="col-md-4 mb-4">
             <div className="card h-100 shadow-sm">
               <div className="card-body">
                 <h5 className="card-title">{e.name}</h5>
                 <ul className="list-unstyled">
                   <li><strong>Date:</strong> {e.date}</li>
                   <li><strong>Location:</strong> {e.location}</li>
                   <li><strong>Type:</strong> {e.type}</li>
                   <li><strong>Cost:</strong> {e.cost}</li>
                 </ul>
               </div>
               <div className="card-footer text-center">
                 <Link to={`./instances/Events_Instance${index + 1}`} className="btn btn-primary">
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


export default Events;