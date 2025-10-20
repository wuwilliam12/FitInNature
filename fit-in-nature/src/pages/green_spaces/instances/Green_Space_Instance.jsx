import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Reviews from "../../components/Reviews";
import ForecastCard from "../../components/ForecastCard";
import Media from "../../components/Media";
import { firstImageFrom } from "../../utils/images";
import { parseLatLon } from "../../utils/coords";

const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://cs373-backend.fitinnature.me"
    : "http://localhost:8080";

const norm = (v) => (v ?? "").toString().trim().toLowerCase();
const isNumeric = (s) => /^\d+$/.test(String(s || ""));

const textOrNA = (v) => (v && v !== "Unknown" ? v : "N/A");
const safeUrl = (u) => (!u || u === "Unknown" ? null : /^https?:\/\//i.test(u) ? u : `https://${u}`);

async function fetchSpaceById(id) {
  const url = `${API_BASE}/api/green-spaces?id=${encodeURIComponent(id)}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Fallback resolver for legacy name-based URLs
async function findSpaceIdByName(name) {
  const target = norm(decodeURIComponent(name || ""));
  for (let page = 1; page <= 50; page += 1) {
    const res = await fetch(`${API_BASE}/api/green-spaces?page=${page}&per_page=50`);
    if (!res.ok) break;
    const json = await res.json();
    const items = Array.isArray(json?.items) ? json.items : [];
    const hit = items.find((p) => norm(p.name) === target);
    if (hit?.id) return hit.id;
    if (json.page >= json.total_pages) break;
  }
  return null;
}

export default function Green_Space_Instance() {
  const { parkName } = useParams(); // can be an id (new) or a name (legacy)
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingRelated, setLoadingRelated] = useState(true);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [relatedVisitorCenters, setRelatedVisitorCenters] = useState([]);

  // Resolve and fetch the item
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        let id = isNumeric(parkName) ? parkName : await findSpaceIdByName(parkName);
        if (!id) throw new Error("not found");
        const data = await fetchSpaceById(id);
        if (!cancelled) setModel(data);
      } catch {
        if (!cancelled) setModel(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [parkName]);

  // Load related (only once we know the parkcode)
  useEffect(() => {
    let cancelled = false;

    async function fetchAll(route, perPage = 50, maxPages = 50) {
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

    (async () => {
      if (!model?.parkcode) {
        setRelatedEvents([]);
        setRelatedVisitorCenters([]);
        setLoadingRelated(false);
        return;
      }

      setLoadingRelated(true);
      const [evAll, vcAll] = await Promise.all([
        fetchAll("activities-events"),
        fetchAll("visitor-centers"),
      ]);

      const code = (model.parkcode || "").toString().trim().toLowerCase();
      const eventsForPark = evAll
        .filter((ev) => (ev.parkcode || "").toString().trim().toLowerCase() === code)
        .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));

      const vcsForPark = vcAll
        .filter((vc) => (vc.parkcode || "").toString().trim().toLowerCase() === code)
        .sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));

      if (!cancelled) {
        setRelatedEvents(eventsForPark);
        setRelatedVisitorCenters(vcsForPark);
        setLoadingRelated(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [model?.parkcode]);

  // ---- Render ----
  if (loading) {
    return (
      <>
        <Navigation />
        <div className="container py-5 text-center"><p>Loading…</p></div>
        <Footer />
      </>
    );
  }

  if (!model) {
    return (
      <>
        <Navigation />
        <div className="container py-5"><p>No park found.</p></div>
        <Footer />
      </>
    );
  }

  const firstImage = firstImageFrom(model.images);
  const showImg = !!firstImage;

  const { lat, lon } = parseLatLon(model.coordinates || null);
  const mapSrc = lat != null && lon != null
    ? `https://www.google.com/maps?q=${lat},${lon}&z=14&output=embed`
    : null;
  const showMapSection = !!mapSrc;

  const activities = textOrNA(model.activities).split(",").map((x) => x.trim()).filter(Boolean);
  const topics = textOrNA(model.topics).split(",").map((x) => x.trim()).filter(Boolean);

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <h1>{model.name}</h1>
        <p><strong>Address:</strong> {textOrNA(model.address)}</p>
        <p><strong>States:</strong> {textOrNA(model.state)}</p>
        <p><strong>Cost:</strong> {textOrNA(model.entrance_fees)}</p>
        <p><strong>Hours of Operation:</strong> <pre style={{ margin: 0 }}>{textOrNA(model.hours) || "See website for details"}</pre></p>
        <p><strong>Phone Number: </strong>{model.contactphone ? <a href={`tel:${model.contactphone}`}>{model.contactphone}</a> : "N/A"}</p>
        <p><strong>Email Address: </strong>{model.contactemail ? <a href={`mailto:${model.contactemail}`}>{model.contactemail}</a> : "N/A"}</p>

        <p>
          <strong>Website:</strong>{" "}
          {safeUrl(model.url)
            ? <a href={safeUrl(model.url)} target="_blank" rel="noreferrer">{model.url}</a>
            : "N/A"}
        </p>

        <hr />
        <h4 className="mt-4">Events at this Park</h4>
        {loadingRelated ? (
          <p>Loading related events…</p>
        ) : relatedEvents.length > 0 ? (
          <ul className="list-unstyled">
            {relatedEvents.map((ev) => (
              <li key={ev.id} className="mb-2">
                {ev.date ? <span className="ms-2 text-muted">{ev.date}</span> : null}{": "}
                <Link to={`/models/activities_events/instances/${encodeURIComponent(ev.id)}`} className="btn btn-outline-primary btn-sm">
                  {ev.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p><strong>No events listed for this park.</strong></p>
        )}

        <h4 className="mt-4">Visitor Centers</h4>
        {loadingRelated ? (
          <p>Loading visitor centers…</p>
        ) : relatedVisitorCenters.length > 0 ? (
          <ul className="list-unstyled">
            {relatedVisitorCenters.map((vc) => (
              <li key={vc.id} className="mb-2">
                <Link to={`/models/visitor_centers/instances/${encodeURIComponent(vc.id)}`} className="btn btn-outline-secondary btn-sm">
                  {vc.name}
                </Link>
                {vc.address ? <span className="ms-2 text-muted">{vc.address}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p><strong>No visitor centers listed for this park.</strong></p>
        )}

        <hr />
        {mapSrc ? (
          <ForecastCard location={model.coordinates} />
        ) : (
          <div className="alert alert-warning mt-3">No map coordinates available for this green space.</div>
        )}

        <hr />
        <h4>Description</h4>
        <p>{textOrNA(model.description)}</p>

        <hr />
        <h4>Activities</h4>
        <ul className="list-unstyled d-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.25rem 1rem" }}>
          {activities.map((item, i) => <li key={i} className="mb-1">{item}</li>)}
        </ul>

        <hr />
        <h4>Topics</h4>
        <ul className="list-unstyled d-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.25rem 1rem" }}>
          {topics.map((item, i) => <li key={i} className="mb-1">{item}</li>)}
        </ul>

        <hr />
        <h4>Directions</h4>
        <p><strong>Information:</strong> {textOrNA(model.directions)}</p>
        <p>
          <strong>Link:</strong>{" "}
          {safeUrl(model.directionsurl)
            ? <a href={safeUrl(model.directionsurl)} target="_blank" rel="noreferrer">{model.directionsurl}</a>
            : "N/A"}
        </p>

        <hr />
        <br />

        {firstImage ? (
          <Media
            showImg={{ display: showImg ? "block" : "none" }}
            showMap={{ display: showMapSection ? "block" : "none" }}
            imgSrc={showImg ? firstImage : ""}
            mapSrc={showMapSection ? mapSrc : ""}
          />
        ) : (
          <div className="alert alert-info"><p>No image available for this green space.</p></div>
        )}
      </div>

      <Reviews />

      <div className="mt-4">
        <Link to="/models/green_spaces" className="btn btn-secondary me-2">← Back to Green Spaces</Link>
        <Link to="/models/visitor_centers" className="btn btn-success me-2">View Visitor Centers</Link>
        <Link to="/models/activities_events" className="btn btn-info">View Activities & Events</Link>
      </div>

      <Footer />
    </>
  );
}
