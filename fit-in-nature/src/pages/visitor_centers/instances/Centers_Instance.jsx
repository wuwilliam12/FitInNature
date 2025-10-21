import React, { useContext, useMemo, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Media from "../../components/Media";
import { VisitorCentersContext } from "../../../App";
import { firstImageFrom } from "../../utils/images";
import { parseLatLon } from "../../utils/coords";
import ForecastCard from "../../components/ForecastCard";
import { fetchNearbyRoutes } from "../../../api/getTransportationData";

const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://cs373-backend.fitinnature.me"
    : "http://localhost:8080";

const norm = (v) => (v ?? "").toString().trim().toLowerCase();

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

async function fetchEnrichedCenterById(id) {
  const url = `${API_BASE}/api/visitor-centers?id=${encodeURIComponent(id)}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

// walk all pages (used only for fallback id resolution)
async function fetchAllPages(route, perPage = 50, maxPages = 50) {
  const all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const res = await fetch(`${API_BASE}/api/${route}?page=${page}&per_page=${perPage}`);
    if (!res.ok) break;
    const json = await res.json();
    const items = Array.isArray(json?.items) ? json.items : [];
    if (!items.length) break;
    all.push(...items);
    if (json.page >= json.total_pages) break;
  }
  return all;
}

function Centers_Instance() {
  const { visitorCenterName } = useParams();           // can be id or name
  const decoded = decodeURIComponent(visitorCenterName || "");
  const { visitorCenters, loading } = useContext(VisitorCentersContext);
  const [transitRoutes, setTransitRoutes] = useState([]);
  const [loadingTransit, setLoadingTransit] = useState(false);

  // Try to find in context (by id or by exact name)
  const vcFromCtx = useMemo(() => {
    const byId = (visitorCenters || []).find((vc) => String(vc.id) === decoded);
    if (byId) return byId;
    return (visitorCenters || []).find((vc) => String(vc.name) === decoded) || null;
  }, [visitorCenters, decoded]);

  // Resolve an id we can query the backend with
  const [resolvedId, setResolvedId] = useState(vcFromCtx?.id || null);

  useEffect(() => {
    let cancelled = false;

    async function ensureId() {
      if (vcFromCtx?.id) {
        setResolvedId(vcFromCtx.id);
        return;
      }
      // If the URL param looks like a numeric id, use it directly
      if (/^\d+$/.test(decoded)) {
        setResolvedId(decoded);
        return;
      }
      // Fallback: scan pages and match by exact name (case-insensitive)
      const all = await fetchAllPages("visitor-centers", 50, 50);
      const byName = all.find((x) => norm(x.name) === norm(decoded));
      if (!cancelled) setResolvedId(byName?.id || null);
    }

    ensureId();
    return () => { cancelled = true; };
  }, [decoded, vcFromCtx]);

  // Enriched VC with related GS + events from backend
  const [enriched, setEnriched] = useState(null);
  const [loadingEnriched, setLoadingEnriched] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadEnriched() {
      if (!resolvedId) {
        setEnriched(null);
        setLoadingEnriched(false);
        return;
      }
      setLoadingEnriched(true);
      const data = await fetchEnrichedCenterById(resolvedId);
      if (!cancelled) {
        setEnriched(data);
        setLoadingEnriched(false);
      }
    }

    loadEnriched();
    return () => { cancelled = true; };
  }, [resolvedId]);

  // Load transit routes when coordinates are available
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!enriched?.coordinates) {
        setTransitRoutes([]);
        return;
      }

      const { lat, lon } = parseLatLon(enriched.coordinates);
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
  }, [enriched?.coordinates]);

  if (loading || loadingEnriched) {
    return (
      <>
        <div className="container py-5 text-center">
          <div className="spinner-border" role="status" />
          <p>Loading visitor center…</p>
        </div>
      </>
    );
  }

  if (!enriched) {
    return (
      <>
        <div className="container py-5 text-center">
          <h1>Visitor Center Not Found</h1>
          <Link to="/models/visitor_centers" className="btn btn-primary">
            Back to Visitor Centers
          </Link>
        </div>
      </>
    );
  }

  // Pull authoritative fields/relationships from enriched payload
  const vc = enriched;
  const hostingPark = enriched?.related?.green_space || null;
  const relatedEvents = enriched?.related?.events || [];
  const phone = vc.contactphone && vc.contactphone !== "N/A" ? vc.contactphone : null;
  const email = vc.contactemail && vc.contactemail !== "N/A" ? vc.contactemail : null;
  const state = vc.state ? vc.state : null;
  const amenities = vc.amenities.split(',').map(x => x.trim()).filter(Boolean);
  const { lat, lon } = parseLatLon(vc.coordinates || null);
  const mapSrc =
    lat != null && lon != null
      ? `https://www.google.com/maps?q=${lat},${lon}&z=14&output=embed`
      : null;
  const showMapSection = !!mapSrc;

  // `images_urls` may be a string of URLs joined by commas; handle both shapes
  const firstImage = firstImageFrom(vc.images);

  return (
    <>
      <div className="container py-5">
        <h1>{vc.name}</h1>
        <p><strong>State:</strong> {state || "N/A"}</p>
        <p><strong>Address:</strong> {vc.address || "N/A"}</p>
        <p><strong>Location:</strong> {vc.location || "N/A"}</p>
        <p><strong>Hours:</strong> 
          <pre style={{ margin: 0 }}>{vc.hours || "See website for details"}</pre>
        </p>
        <p><strong>Phone Number: </strong>{phone ? <a href={`tel:${phone}`}>{phone}</a> : "N/A"}</p>
        <p><strong>Email Address: </strong>{email ? <a href={`mailto:${email}`}>{email}</a> : "N/A"}</p>

        <p>
          <strong>Website:</strong>{" "}
          {vc.url
            ? <a href={vc.url} target="_blank" rel="noreferrer">{vc.url}</a>
            : "N/A"}
        </p>

        <hr />
        <h4 className="mt-4">Related Park</h4>
        <div className="mt-3">
          {hostingPark ? (
            <p>
              <Link
                to={`/models/green_spaces/instances/${encodeURIComponent(hostingPark.name)}`}
                className="btn btn-outline-success btn-sm ms-2"
              >
                {hostingPark.name}
              </Link>
            </p>
          ) : (
            <p><strong>Park:</strong> Not linked</p>
          )}
        </div>

        <h4 className="mt-4">Events at this Park</h4>
        {relatedEvents.length > 0 ? (
          <ul className="list-unstyled">
            {relatedEvents.map((ev) => (
              <li key={ev.id} className="mb-2">
                {ev.date ? <span className="text-muted me-2">{ev.date}{": \t"}</span> : null}
                <Link
                  to={`/models/activities_events/instances/${encodeURIComponent(ev.name)}`}
                  className="btn btn-outline-info btn-sm"
                >
                  {ev.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p><strong>No events found for this park.</strong></p>
        )}

        <hr />
        {mapSrc ? (
          <ForecastCard location={vc.coordinates} />
        ) : (
          <div className="alert alert-warning mt-3">No forecast available for this visitor center.</div>
        )}

        <hr />
        <h4>Description</h4>
        <p>{vc.description}</p>

        <hr />
        <h4>Amenities</h4>
        <ul
          className="list-unstyled d-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.25rem 1rem'
          }}
        >
          {amenities.map((item, i) => (
            <li key={i} className="mb-1">{item}</li>
          ))}
        </ul>

        <hr />
        <h4>Directions</h4>
        <p><strong>Information:</strong> {vc.directions}</p>
        <p>
          <strong>Link:</strong>{" "}
          {vc.directionsurl
            ? <a href={vc.directionsurl} target="_blank" rel="noreferrer">{vc.directionsurl}</a>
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
          <p><strong>No transit routes found within 1km of this visitor center.</strong></p>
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
            <p>No image available for this green space.</p>
          </div>
        )}
      </div>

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
    </>
  );
}

export default Centers_Instance;
