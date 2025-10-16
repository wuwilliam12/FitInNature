import React, { useContext } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Reviews from "../../components/Reviews";
import { GreenSpacesContext, EventsContext } from "../../../App";
import TonightForecastCard from "../../components/tonightForecastCard";

function Green_Space_Instance() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const { events } = useContext(EventsContext);
  const { parkName } = useParams();
  const decodedName = decodeURIComponent(parkName);
  const space = spaces.find((p) => p.name === decodedName);

  const relatedEvent = events.find(
    (ev) => ev.relatedPark?.toLowerCase() === decodedName.toLowerCase()
  );

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="container py-5 text-center">
          <p>Loading...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!space) {
    return (
      <>
        <Navigation />
        <div className="container py-5">
          <p>No park found.</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <h1>
          <strong>Name:</strong> {space.name}
        </h1>
        <p>
          <strong>Address:</strong> {space.address || "N/A"}
        </p>
        <p>
          <strong>Cost:</strong> {space.cost}
        </p>
        <p>
          <strong>Hours of Operation:</strong> {space.hours}
        </p>
        <p>
          <strong>Contacts:</strong>{" "}
          {space.phone && space.phone !== "N/A" ? (
            <a href={`tel:${space.phone}`}>{space.phone}</a>
          ) : (
            ""
          )}
          {space.phone && space.email && space.email !== "N/A" ? " | " : ""}
          {space.email && space.email !== "N/A" ? (
            <a href={`mailto:${space.email}`}>{space.email}</a>
          ) : (
            !space.phone && "N/A"
          )}
        </p>

        {relatedEvent ? (
          <p className="mt-4">
            <strong>Upcoming Event:</strong>{" "}
            <Link
              to={`/models/activities_events/instances/${encodeURIComponent(relatedEvent.id)}`}
              className="btn btn-outline-primary btn-sm ms-2"
            >
              {relatedEvent.name}
            </Link>
          </p>
        ) : (
          <p>
            <strong>No upcoming events listed for this park.</strong>
          </p>
        )}

        <hr />
        <h4>Description</h4>
        <p>{space.description}</p>
        {space.location && <TonightForecastCard location={space.location} />}
      </div>

      <Reviews />

      <Footer />
    </>
  );
}

export default Green_Space_Instance;
