import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import EventForm from "../components/EventForm";
import { EventsContext } from "../../App";

function Events() {
  const { events, loading } = useContext(EventsContext);
  const [sortBy, setSortBy] = useState("date");

  const sorted = useMemo(() => {
    const toKey = (e) =>
      sortBy === "name"
        ? e.name
        : sortBy === "category"
        ? e.category
        : e.date;
    return [...events].sort((a, b) => (toKey(a) || "").localeCompare(toKey(b) || ""));
  }, [events, sortBy]);

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <div className="row">
          <div className="col-6">
            <h1>Activites / Events</h1>
          </div>

          <EventForm />
        </div>

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading events...</p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
              <p className="mb-3 mb-md-0">
                <strong>Total events:</strong> {sorted.length}
              </p>
              <div>
                <label className="me-2"><strong>Sort by:</strong></label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select d-inline-block w-auto"
                >
                  <option value="date">Date (A–Z)</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="category">Category (A–Z)</option>
                </select>
              </div>
            </div>

            <div className="row">
              {sorted.map((ev) => (
                <div key={ev.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title"><strong>Name:</strong> {ev.name}</h5>
                      <ul className="list-unstyled">
                        <li><strong>Category:</strong> {ev.category}</li>
                        <li><strong>Date:</strong> {ev.date}</li>
                        <li><strong>Organization/Contact:</strong> {ev.orgOrContact}</li>
                        <li><strong>Price:</strong> {ev.priceLabel}</li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`/models/activities_events/instances/${encodeURIComponent(ev.id)}`}
                        className="btn btn-primary"
                      >
                        View {ev.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Events;