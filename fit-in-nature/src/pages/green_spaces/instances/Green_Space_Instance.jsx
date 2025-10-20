import React, { useContext, useMemo, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Reviews from "../../components/Reviews";
import { GreenSpacesContext } from "../../../App";
import ForecastCard from "../../components/ForecastCard";
import Media from "../../components/Media";
import { firstImageFrom } from "../../utils/images";
import { parseLatLon } from "../../utils/coords";

const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://cs373-backend.fitinnature.me"
    : "http://localhost:8080";

const norm = (v) => (v ?? "").toString().trim().toLowerCase();

async function fetchEnrichedSpaceById(id) {
  const url = `${API_BASE}/api/green-spaces?id=${encodeURIComponent(id)}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

const getCode = (obj) => {
  const raw = obj?.parkcode ?? obj?.parkCode ?? obj?.sitecode;
  if (Array.isArray(raw)) return norm(raw[0]);
  return norm(raw);
};

// generic page-walker for your existing endpoints
async function fetchAllPages(route, perPage = 50, maxPages = 50) {
  const all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const url = `${API_BASE}/api/${route}?page=${page}&per_page=${perPage}`;
    const res = await fetch(url);
    if (!res.ok) {
      console.warn("fetchAllPages: non-OK", res.status, url);
      break;
    }
    const json = await res.json();
    const items = Array.isArray(json?.items) ? json.items : [];
    if (items.length === 0) break;
    all.push(...items);
    if (json.page >= json.total_pages) break;
  }
  return all;
}

const textOrNA = (v) => (v && v !== "Unknown" ? v : "N/A");
const safeUrl = (u) => {
  if (!u || u === "Unknown") return null;
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
};

function Green_Space_Instance() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const { parkName } = useParams();
  const decodedName = decodeURIComponent(parkName);

  // find the displayed park from context (by name)
  const space = useMemo(
    () => (spaces || []).find((p) => p?.name === decodedName),
    [spaces, decodedName]
  );

  const [resolvedId, setResolvedId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!space) { setResolvedId(null); return; }
      // try to find id by scanning API pages (you already have fetchAllPages)
      const all = await fetchAllPages("green-spaces", 50, 50);
      const match = all.find(p => norm(p.name) === norm(space.name));
      if (!cancelled) setResolvedId(match?.id || null);
    })();
    return () => { cancelled = true; };
  }, [space]);

  const [enriched, setEnriched] = useState(null);
  const [loadingEnriched, setLoadingEnriched] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!resolvedId) { setEnriched(null); setLoadingEnriched(false); return; }
      setLoadingEnriched(true);
      const data = await fetchEnrichedSpaceById(resolvedId);
      if (!cancelled) { setEnriched(data); setLoadingEnriched(false); }
    })();
    return () => { cancelled = true; };
  }, [resolvedId]);

  // then render using enriched if present
  const model = enriched || space;
  const firstImage = firstImageFrom(model?.images);
  const showImg = !!firstImage;


  // resolve a parkcode to use for filtering:
  // 1) use space.parkcode if present
  // 2) otherwise, fetch /api/green-spaces pages and find park by name
  const [resolvedParkcode, setResolvedParkcode] = useState("");
  const [resolvedCoords, setResolvedCoords] = useState(null);

  const coordsForForecast = space?.coordinates ?? resolvedCoords ?? null;
  const { lat, lon } = parseLatLon(coordsForForecast || null);
  const mapSrc =
    lat != null && lon != null
      ? `https://www.google.com/maps?q=${lat},${lon}&z=14&output=embed`
      : null;
  const showMapSection = !!mapSrc;

  useEffect(() => {
    let cancelled = false;

    async function ensureParkMeta() {
      if (!space) {
        setResolvedParkcode("");
        setResolvedCoords(null);
        return;
      }

      // 1) parkcode (existing logic)
      const directCode = getCode(space);
      // 2) coordinates might be present already in this shape
      const directCoords = space?.coordinates ?? null;

      if (directCode && directCoords) {
        setResolvedParkcode(directCode);
        setResolvedCoords(directCoords);
        return;
      }

      // fallback: fetch all parks and match by name (or code)
      const allParks = await fetchAllPages("green-spaces", 50, 50);
      const lowerName = norm(space?.name);
      const match = allParks.find(p => norm(p?.name) === lowerName);

      setResolvedParkcode(directCode || getCode(match) || "");
      setResolvedCoords(directCoords || match?.coordinates || null);
    }

    ensureParkMeta();
    return () => { cancelled = true; };
  }, [space]);

  // local state for related data fetched on-demand
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [relatedVisitorCenters, setRelatedVisitorCenters] = useState([]);
  const [loadingRelated, setLoadingRelated] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadRelated() {
      if (!space) {
        setRelatedEvents([]);
        setRelatedVisitorCenters([]);
        setLoadingRelated(false);
        return;
      }

      setLoadingRelated(true);

      // fetch everything and filter here
      const [allEvents, allVCs] = await Promise.all([
        fetchAllPages("activities-events", 50, 50),
        fetchAllPages("visitor-centers", 50, 50),
      ]);

      const sc0 = resolvedParkcode;
      const lowerName = norm(space?.name);

      // If the space parkcode is missing or clearly bogus (very short),
      // try to recover it from any event that matches by location/name.
      let sc = sc0;
      if (!sc || sc.length < 3) {
        const evWithCode = (allEvents || []).find(
          (ev) => norm(ev.location) === lowerName && getCode(ev)
        );
        if (evWithCode) sc = getCode(evWithCode);
      }

      // Now use `sc` consistently for BOTH events and visitor centers.
      const eventsForPark = (allEvents || [])
        .filter((ev) => {
          const evCode = getCode(ev);
          const evLoc  = norm(ev?.location);
          return (evCode && sc && evCode === sc) || (evLoc && evLoc === lowerName);
        })
        .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));

      const vcsForPark = (allVCs || [])
        .filter((vc) => getCode(vc) === sc)
        .sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));

      if (!cancelled) {
        setRelatedEvents(eventsForPark);
        setRelatedVisitorCenters(vcsForPark);

        const vcCodes = allVCs.map((vc) => getCode(vc));
        const nonEmptyVcCodes = vcCodes.filter(Boolean);
        setLoadingRelated(false);
      }
    }

    loadRelated();
    return () => { cancelled = true; };
  }, [space, resolvedParkcode]);

  // early returns AFTER hooks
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
  
  const activities = textOrNA(model?.activities).split(',').map(x => x.trim()).filter(Boolean);
  const topics = textOrNA(model?.topics).split(',').map(x => x.trim()).filter(Boolean);

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <h1>{model?.name}</h1>
        <p><strong>Address:</strong> {textOrNA(model?.address)}</p>
        <p><strong>States:</strong> {textOrNA(model?.state)}</p>
        <p><strong>Cost:</strong> {textOrNA(model?.entrance_fees)}</p>
        <p><strong>Hours of Operation:</strong> 
          <pre style={{ margin: 0 }}>{textOrNA(model?.hours) || "See website for details"}</pre>
        </p>

        <p>
          <strong>Phone Number: </strong>
          {model?.contactphone && model.contactphone !== "N/A"
            ? <a href={`tel:${model.contactphone}`}>{model.contactphone}</a>
            : "N/A"}
        </p>

        <p>
          <strong>Email Address: </strong>
          {model?.contactemail && model.contactemail !== "N/A"
            ? <a href={`mailto:${model.contactemail}`}>{model.contactemail}</a>
            : "N/A"}
        </p>

        <p>
          <strong>Website:</strong>{" "}
          {safeUrl(model?.url)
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
                {ev.date ? <span className="ms-2 text-muted">{ev.date}</span> : null}{": \t"}
                <Link
                  to={`/models/activities_events/instances/${encodeURIComponent(ev.id)}`}
                  className="btn btn-outline-primary btn-sm"
                >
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
                <Link
                  to={`/models/visitor_centers/instances/${encodeURIComponent(vc.id)}`}
                  className="btn btn-outline-secondary btn-sm"
                >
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
        {coordsForForecast ? (
          <ForecastCard location={coordsForForecast} />
        ) : (
          <div className="alert alert-warning mt-3">
            No map coordinates available for this green space.
          </div>
        )}

        
        <hr />
        <h4>Description</h4>
        <p>{textOrNA(model?.description)}</p>

        <hr />
        <h4>Activities</h4>
        <ul
          className="list-unstyled d-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.25rem 1rem'
          }}
        >
          {activities.map((item, i) => (
            <li key={i} className="mb-1">{item}</li>
          ))}
        </ul>

        <hr />
        <h4>Topics</h4>
        <ul
          className="list-unstyled d-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.25rem 1rem'
          }}
        >
          {topics.map((item, i) => (
            <li key={i} className="mb-1">{item}</li>
          ))}
        </ul>

        <hr />
        <h4>Directions</h4>
        <p><strong>Information:</strong> {textOrNA(model?.directions)}</p>
        <p>
          <strong>Link:</strong>{" "}
          {safeUrl(model?.directionsurl)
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
          <div className="alert alert-info">
            <p>No image available for this green space.</p>
          </div>
        )}

      </div>

      <Reviews />

      <div className="mt-4">
        <Link to="/models/green_spaces" className="btn btn-secondary me-2">
          ← Back to Green Spaces
        </Link>
        <Link to="/models/visitor_centers"  className="btn btn-success me-2">
          View Visitor Centers
        </Link>
        <Link to="/models/activities_events" className="btn btn-info">
          View Activities & Events
        </Link>
      </div>

      <Footer />
    </>
  );
}

export default Green_Space_Instance;
