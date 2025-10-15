import React, { useContext } from "react";
import { useParams, Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";
import { VisitorCentersContext } from "../../../App";

function Communities_Instance() {
  const { visitorCenterId } = useParams();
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
            <p>Loading visitor center...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // Find the visitor center by ID
  const visitorCenter = visitorCenters.find(vc => vc.id.toString() === visitorCenterId);

  if (!visitorCenter) {
    return (
      <>
        <Navigation />
        <div className="container py-5">
          <div className="text-center">
            <h1>Visitor Center Not Found</h1>
            <p>The requested visitor center could not be found.</p>
            <Link to="/models/visitor_centers" className="btn btn-primary">
              Back to Visitor Centers
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }



  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1>{visitorCenter.name}</h1>
        <p><strong>State:</strong> {visitorCenter.state || 'N/A'}</p>
        <p><strong>Location:</strong> {visitorCenter.location || 'Location not available'}</p>
        <p><strong>Hours:</strong> {visitorCenter.hours || 'See website for details'}</p>
        <p><strong>Amenities:</strong> {visitorCenter.amenities || 'Various amenities available'}</p>

        <div className="mt-4">
          <Link to="/models/visitor_centers" className="btn btn-secondary me-2">
            ← Back to Visitor Centers
          </Link>
          <Link to="/models/green_spaces" className="btn btn-success me-2">
            View Green Spaces
          </Link>
          <Link to="/models/activities_events" className="btn btn-info">
            View Activities & Events
          </Link>
        </div>

        <br />

        {visitorCenter.image_url ? (
          <Media
            showImg={{ display: 'block' }}
            showMap={{ display: 'none' }}
            imgSrc={visitorCenter.image_url}
            mapSrc=""
          />
        ) : (
          <div className="alert alert-info">
            <p>No image available for this visitor center.</p>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Communities_Instance;