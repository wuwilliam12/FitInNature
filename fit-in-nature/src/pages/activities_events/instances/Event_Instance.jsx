import React, { useContext } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import { EventsContext, GreenSpacesContext } from "../../../App";
import Reviews from "../../components/Reviews";
import { BookmarksIcons } from "../../ProfilePage";

function Event_Instance() {
  const { events, loading } = useContext(EventsContext);
  const { spaces } = useContext(GreenSpacesContext);
  const { eventId } = useParams();
  const decoded = decodeURIComponent(eventId);

  const event =
    events.find((e) => e.id === decoded) ||
    events.find(
      (e) =>
        `${(e.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${e.date || "na"}` ===
        decoded
    );

  const hostingPark = event
    ? spaces.find(
        (p) =>
          p.name.toLowerCase() === (event.relatedPark || "").toLowerCase()
      )
    : null;

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="container py-5 text-center"><p>Loading...</p></div>
        <Footer />
      </>
    );
  }

  if (!event) {
    return (
      <>
        <Navigation />
        <div className="container py-5"><p>No event found.</p></div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <div className="row">
          <div className="col-9">
            <h1><strong>Name:</strong> {event.name}</h1>
          </div>
          <div className="col-3 d-flex justify-content-end">
            <BookmarksIcons />
          </div>
        </div>
        <p><strong>Category:</strong> {event.category}</p>
        <p><strong>Date:</strong> {event.date}</p>
        <p><strong>Organization/Contact:</strong> {event.orgOrContact}</p>
        <p><strong>Price:</strong> {event.priceLabel}</p>

        {hostingPark ? (
          <p className="mt-4">
            <strong>Hosting Space:</strong>{" "}
            <Link
              to={`/models/green_spaces/instances/${encodeURIComponent(hostingPark.name)}`}
              className="btn btn-outline-primary btn-sm ms-2"
            >
              {hostingPark.name}
            </Link>
          </p>
        ) : (
          <p><strong>No hosting park listed.</strong></p>
        )}

        <hr />
        <h4>Description</h4>
        <p>{event.description}</p>
      </div>
      < Reviews />

      <Footer />
    </>
  );
}

export default Event_Instance;