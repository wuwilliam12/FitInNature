import React, { useContext } from "react";
import { Link } from "react-router-dom";

import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import { VisitorCentersContext } from "../../App";

function Communities() {
  const { visitorCenters, loading } = useContext(VisitorCentersContext);

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="container py-5">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading visitor centers...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }


 return (
   <>
     < Navigation/>

     <div className="container py-5">
       <h1>Visitor Centers</h1>
       <p><strong>Total visitor centers:</strong> {visitorCenters.length}</p>
       <div className="row">
         {visitorCenters.map((vc, index) => (
           <div key={index} className="col-md-4 mb-4">
             <div className="card h-100 shadow-sm">
               <div className="card-body">
                 <h5 className="card-title"><strong>Name:</strong> {vc.name}</h5>
                 <ul className="list-unstyled">
                   <li><strong>State:</strong> {vc.state}</li>
                   <li><strong>Location:</strong> {vc.location}</li>
                   <li><strong>Hours:</strong> {vc.hours}</li>
                   <li><strong>Amenities:</strong> {vc.amenities}</li>
                 </ul>
               </div>
               <div className="card-footer text-center">
                 <Link to={`./instances/Communities_Instance${index + 1}`} className="btn btn-primary">
                   View {vc.name}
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


export default Communities;