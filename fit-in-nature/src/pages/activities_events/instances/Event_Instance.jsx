import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Reviews from "../../components/Reviews";
import { BookmarksIcons } from "../../ProfilePage";
import Media from "../../components/Media";
import { parseLatLon } from "../../utils/coords";
import ForecastCard from "../../components/ForecastCard";
import { fetchNearbyRoutes } from "../../../api/getTransportationData";

const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://cs373-backend.fitinnature.me"
    : "http://localhost:8080";

const norm = (v) => (v ?? "").toString().trim().toLowerCase();
const isNumeric = (s) => /^\d+$/.test(String(s || ""));

function getRouteTypeName(routeType) {
  const routeTypes = {
    0: 'Tram/Light Rail',
    1: 'Subway/Metro',
    2: 'Rail',
    3: 'Bus',
    4: 'Ferry',
    5: 'Cable Car',
    6: 'Gondola',
    7: 'Funicular'
  };
  return routeTypes[routeType] || `Type ${routeType}`;
}

async function fetchEventById(id) {
  const url = `${API_BASE}/api/activities-events?id=${encodeURIComponent(
    id
  )}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Fallback resolver for legacy name/slug URLs
async function resolveEventIdFromNameOrSlug(raw) {
  const target = norm(decodeURIComponent(raw || ""));
  const makeSlug = (e) =>
    `${(e.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${e.date || "na"}`;

  for (let page = 1; page <= 50; page += 1) {
    const res = await fetch(`${API_BASE}/api/activities-events?page=${page}&per_page=50`);
    if (!res.ok) break;
    const json = await res.json();
    const items = Array.isArray(json?.items) ? json.items : [];
    if (!items.length) break;

    const hit =
      items.find((e) => norm(e.name) === target) ||
      items.find((e) => makeSlug(e) === target);
    if (hit?.id) return hit.id;

    if (json.page >= json.total_pages) break;
  }
  return null;
}

function normalizeImages(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean).map(String);
  if (typeof val === "string") return val.split(",").map((s) => s.trim()).filter(Boolean);
  if (Array.isArray(val?.data)) return normalizeImages(val.data);
  if (typeof val === "object" && val.url) return [val.url];
  return [];
}

export default function Event_Instance() {
  const { eventName } = useParams(); // may be id (new) or name/slug (legacy)
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [transitRoutes, setTransitRoutes] = useState([]);
  const [loadingTransit, setLoadingTransit] = useState(false);

  // Resolve -> fetch enriched single item
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const id = isNumeric(eventName)
          ? eventName
          : await resolveEventIdFromNameOrSlug(eventName);
        if (!id) throw new Error("not found");
        const data = await fetchEventById(id);
        if (!cancelled) setEvent(data);
      } catch {
        if (!cancelled) setEvent(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [eventName]);

  // Load transit routes when coordinates are available
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!event?.coordinates) {
        setTransitRoutes([]);
        return;
      }

      const { lat, lon } = parseLatLon(event.coordinates);
      if (lat == null || lon == null) {
        setTransitRoutes([]);
        return;
      }

      setLoadingTransit(true);
      try {
        const routes = await fetchNearbyRoutes(lat, lon, 1000); // 1000m radius
        if (!cancelled) {
          setTransitRoutes(routes);
        }
      } catch (error) {
        console.error('Error loading transit routes:', error);
        if (!cancelled) {
          setTransitRoutes([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingTransit(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [event?.coordinates]);

  if (loading) {
    return (
      <>
        <div className="container py-5 text-center"><p>Loading…</p></div>
      </>
    );
  }

  if (!event) {
    return (
      <>
        <div className="container py-5"><p>No event found.</p></div>
      </>
    );
  }

  // Relationships (present when include_related=1)
  const hostingPark = event?.related?.green_space || null;
  const visitorCenters = event?.related?.visitor_centers || [];

  // Images (handle different shapes)
  const imgs =
    normalizeImages(event?.images) ||
    normalizeImages(event?.images_urls);
  let firstImage = imgs?.[0] ?? null;
  if (firstImage && firstImage.startsWith("/common")) {
    firstImage = "https://www.nps.gov" + firstImage;
  }

  const phone =
    event.contactphone && event.contactphone !== "N/A" ? event.contactphone : null;
  const email =
    event.contactemail && event.contactemail !== "N/A" ? event.contactemail : null;
  const { lat, lon } = parseLatLon(event.coordinates || null);
  const mapSrc =
    lat != null && lon != null
      ? `https://www.google.com/maps?q=${lat},${lon}&z=14&output=embed`
      : null;
  const showMapSection = !!mapSrc;
  const today = new Date().toISOString().split('T')[0];;

  return (
    <>
      <div className="container py-5">
        <div className="row">
          <div className="col-9"><h1>{event.name}</h1></div>
          <div className="col-3 d-flex justify-content-end"><BookmarksIcons eventId={event.id}/></div>
        </div>

        <p><strong>Type:</strong> {event.type || "N/A"}</p>
        <p><strong>Date:</strong> {event.date || "TBD"}</p>
        <p><strong>Time:</strong> {event.time || "TBD"}</p>
        <p><strong>Location:</strong> {event.location || hostingPark?.name || "N/A"}</p>
        <p><strong>Cost:</strong> {event.priceLabel || event.cost || "N/A"}</p>
        <p><strong>Phone Number: </strong>{phone ? <a href={`tel:${phone}`}>{phone}</a> : "N/A"}</p>
        <p><strong>Email Address: </strong>{email ? <a href={`mailto:${email}`}>{email}</a> : "N/A"}</p>

        <hr />
        <h4 className="mt-4">Hosting Park</h4>
        <div className="mt-3">
          {hostingPark ? (
            <p>
              <Link
                to={`/models/green_spaces/instances/${encodeURIComponent(hostingPark.name)}`}
                className="btn btn-outline-success btn-sm ms-2"
              >
                {hostingPark.name}
              </Link>
              {hostingPark.address ? <span className="ms-2 text-muted">{hostingPark.address}</span> : "No address"}
            </p>
          ) : (
            <p><strong>Park:</strong> Not linked</p>
          )}
        </div>

        <h4 className="mt-4">Visitor Centers</h4>
        {visitorCenters.length > 0 ? (
          <ul className="list-unstyled">
            {visitorCenters.map((vc) => (
              <li key={vc.id} className="mb-2">
                <Link
                  to={`/models/visitor_centers/instances/${encodeURIComponent(vc.id)}`}
                  className="btn btn-outline-secondary btn-sm"
                >
                  {vc.name}
                </Link>
                {vc.address ? <span className="ms-2 text-muted">{vc.address}</span> : "No address"}
              </li>
            ))}
          </ul>
        ) : (
          <p><strong>No visitor centers listed for this event.</strong></p>
        )}

        {event.date === today && event.coordinates === today ? (<hr />) : (<p></p>)}
        {event.date === today && event.coordinates === today ? (
          mapSrc ? (
            <ForecastCard location={event.coordinates} dateStr={event.date || "Today"} />
          ) : (
            <div className="alert alert-warning mt-3">No forecast available for this event.</div>
          )
        ) : (<p></p>)
        }

        <hr />
        <h4>Description</h4>
        {/* Removes html elements */}
        <div dangerouslySetInnerHTML={{ __html: event.description || "N/A" }} />

        <hr />
        <h4>Additional Links</h4>
        <p>
          <strong>More info:</strong>{" "}
          {event.infourl
            ? <a href={event.infourl} target="_blank" rel="noreferrer">{event.infourl}</a>
            : "N/A"}
        </p>
        <p>
          <strong>Registration:</strong>{" "}
          {event.regresurl
            ? <a href={event.regresurl} target="_blank" rel="noreferrer">{event.regresurl}</a>
            : "N/A"}
        </p>

        <hr />
        <h4 className="mt-4">Nearby Transit Routes</h4>
        {loadingTransit ? (
          <p>Loading transit routes…</p>
        ) : transitRoutes.length > 0 ? (
          <div className="row">
            {transitRoutes.slice(0, 10).map((route) => (
              <div key={route.id} className="col-md-6 col-lg-4 mb-3">
                <div className="card h-100">
                  <div className="card-body">
                    <h6 className="card-title">
                      {route.route_short_name && route.route_long_name
                        ? `${route.route_short_name} - ${route.route_long_name}`
                        : route.route_long_name || route.route_short_name || 'Unnamed Route'}
                    </h6>
                    <p className="card-text">
                      <small className="text-muted">
                        Route Type: {getRouteTypeName(route.route_type)}
                      </small>
                    </p>
                    {route.agency && (
                      <p className="card-text">
                        <small className="text-muted">
                          Agency: {route.agency.agency_name}
                        </small>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p><strong>No transit routes found within 1km of this event.</strong></p>
        )}

        <hr />
        <br />
        {firstImage || showMapSection ? (
          <Media
            showImg={{ display: firstImage ? "block" : "none" }}
            showMap={{ display: showMapSection ? "block" : "none" }}
            imgSrc={firstImage ? firstImage : ""}
            mapSrc={showMapSection ? mapSrc : ""}
          />
        ) : (
          <div className="alert alert-info">
            <p>No image available for this event.</p>
          </div>
        )}
      </div>

      <Reviews
        targetType="event"
        targetId={event.id}
      />

      <div className="mt-4">
        <Link to="/models/activities_events" className="btn btn-secondary me-2">
          ← Back to Activities & Events
        </Link>
        <Link to="/models/green_spaces" className="btn btn-info">
          View Green Spaces
        </Link>
        <Link to="/models/visitor_centers" className="btn btn-success ms-2">
          View Visitor Centers
        </Link>
      </div>
    </>
  );
}
