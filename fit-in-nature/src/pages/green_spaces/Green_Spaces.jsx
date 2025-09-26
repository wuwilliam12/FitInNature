import React, { useState } from "react";
import { Link } from "react-router-dom";


function Green_Spaces() {
 const [spaces] = useState([
   {
     name: "Barton Springs",
     address: "2131 William Barton Dr, Austin, TX 78746",
     type: "Park",
     proximity: "...",
     size: "...",
   },
   {
     name: "Mueller Park",
     address: "4550 Mueller Blvd, Austin, TX 78723",
     type: "Park",
     proximity: "...",
     size: "...",
   },
   {
     name: "Pease Park",
     address: "1100 Kingsbury St, Austin, TX 78703",
     type: "Park",
     proximity: "...",
     size: "...",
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
       <h1>Green Spaces</h1>
       <p><strong>Total green spaces:</strong> {spaces.length}</p>
       <div className="row">
         {spaces.map((s, index) => (
           <div key={index} className="col-md-4 mb-4">
             <div className="card h-100 shadow-sm">
               <div className="card-body">
                 <h5 className="card-title">{s.name}</h5>
                 <ul className="list-unstyled">
                   <li><strong>City/Address:</strong> {s.address}</li>
                   <li><strong>Type:</strong> {s.type}</li>
                   <li><strong>Proximity:</strong> {s.proximity}</li>
                   <li><strong>Size:</strong> {s.size}</li>
                 </ul>
               </div>
               <div className="card-footer text-center">
                 <Link to={`./instances/Green_Spaces_Instance${index + 1}`} className="btn btn-primary">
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


export default Green_Spaces;