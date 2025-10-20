import React, { useContext, useMemo, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import { EventsContext } from "../../../App";
import Reviews from "../../components/Reviews";
import { BookmarksIcons } from "../../ProfilePage";
import Media from "../../components/Media";
import { firstImageFrom } from "../../utils/images";

const API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://cs373-backend.fitinnature.me"
    : "http://localhost:8080";

const norm = (v) => (v ?? "").toString().trim().toLowerCase();

async function fetchEnrichedEventById(id) {
  const url = `${API_BASE}/api/activities-events?id=${encodeURIComponent(id)}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

function Event_Instance() {
  const { events, loading } = useContext(EventsContext);
  const { eventName } = useParams();
  const decoded = decodeURIComponent(eventName || "");

  // Find by ID or by name/slug in context
  const eventFromCtx = useMemo(() => {
    const byId = events.find((e) => String(e.id) === decoded);
    if (byId) return byId;
    const byExactName = events.find((e) => String(e.name) === decoded);
    if (byExactName) return byExactName;
    const bySlug = events.find(
      (e) =>
        `${(e.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${e.date || "na"}` ===
        decoded
    );
    return bySlug || null;
  }, [events, decoded]);

  // Resolve the event id: use ctx match if present; otherwise try to fetch all pages once
  const [resolvedId, setResolvedId] = useState(eventFromCtx?.id || null);

  useEffect(() => {
    let cancelled = false;

    async function ensureId() {
      if (eventFromCtx?.id) {
        setResolvedId(eventFromCtx.id);
        return;
      }
      // If the URL contained a numeric id, use it directly
      if (/^\d+$/.test(decoded)) {
        setResolvedId(decoded);
        return;
      }
      // As a fallback: fetch pages and find by name/slug
      const all = [];
      for (let page = 1; page <= 50; page += 1) {
        const res = await fetch(`${API_BASE}/api/activities-events?page=${page}&per_page=50`);
        if (!res.ok) break;
        const json = await res.json();
        const items = Array.isArray(json?.items) ? json.items : [];
        if (!items.length) break;
        all.push(...items);
        if (json.page >= json.total_pages) break;
      }
      const byName = all.find((e) => String(e.name) === decoded);
      const bySlug = all.find(
        (e) =>
          `${(e.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${e.date || "na"}` ===
          decoded
      );
      const found = byName || bySlug || null;
      if (!cancelled) setResolvedId(found?.id || null);
    }

    ensureId();
    return () => { cancelled = true; };
  }, [decoded, eventFromCtx]);

  // Enriched event from backend (includes relationships)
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
      const data = await fetchEnrichedEventById(resolvedId);
      if (!cancelled) {
        setEnriched(data);
        setLoadingEnriched(false);
      }
    }

    loadEnriched();
    return () => { cancelled = true; };
  }, [resolvedId]);

  if (loading || loadingEnriched) {
    return (
      <>
        <Navigation />
        <div className="container py-5 text-center"><p>Loading…</p></div>
        <Footer />
      </>
    );
  }

  // Fall back to context event if enrichment somehow failed
  const event = enriched || eventFromCtx;

  if (!event) {
    return (
      <>
        <Navigation />
        <div className="container py-5"><p>No event found.</p></div>
        <Footer />
      </>
    );
  }

  // pull relationships from enriched payload if present
  const hostingPark = enriched?.related?.green_space || null;
  const visitorCenters = enriched?.related?.visitor_centers || [];

  // Note: your API already sets `location` to GS name when known
  const displayLocation = enriched?.location || event.location;

  const phone = event.contactphone && event.contactphone !== "N/A" ? event.contactphone : null;
  const email = event.contactemail && event.contactemail !== "N/A" ? event.contactemail : null;

  // `images_urls` may be a string of URLs joined by commas; handle both shapes
  function normalizeImages(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean).map(String);
    if (typeof val === "string")
      return val.split(",").map(s => s.trim()).filter(Boolean);
    // sometimes APIs hand back [{url: "..."}]
    if (Array.isArray(val?.data)) return normalizeImages(val.data);
    if (typeof val === "object" && val.url) return [val.url];
    return [];
  }

  const images =
    normalizeImages(enriched?.images)         // preferred (single-item API)
    || normalizeImages(eventFromCtx?.images)  // fallback (list API in context)
    || normalizeImages(enriched?.images_urls) // super-safe fallback
    || normalizeImages(eventFromCtx?.images_urls);

  let firstImage = images?.[0] ?? null;
  if (firstImage && firstImage.startsWith("/common")) {
    firstImage = "https://www.nps.gov" + firstImage;
  }

  console.log("[Event images]", enriched?.images, eventFromCtx?.images);

  return (
    <>
      <Navigation />
      <div className="container py-5">
        <div className="row">
          <div className="col-9"><h1>{event.name}</h1></div>
          <div className="col-3 d-flex justify-content-end"><BookmarksIcons /></div>
        </div>


        <p><strong>Category:</strong> {event.category || event.type}</p>
        <p><strong>Date:</strong> {event.date || "TBD"}</p>
        <p><strong>Contacts:</strong>{" "}
          {phone || email ? (
            <>
              {phone ? (
                <a href={`tel:${phone}`}>{phone}</a>
              ) : "N/A"}
              {phone && email && " | "}
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : null}
            </>
          ) : (
            "N/A"
          )}
        </p>
        <p><strong>Price:</strong> {event.priceLabel || event.cost || "N/A"}</p>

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
                {vc.address ? <span className="ms-2 text-muted">{vc.address}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p><strong>No visitor centers listed for this event.</strong></p>
        )}

        <hr />
        <h4>Description</h4>
        <p>{event.description}</p>

        <br />
        {firstImage ? (
          <Media
            showImg={{ display: "block" }}
            showMap={{ display: "none" }}
            imgSrc={firstImage}
            mapSrc=""
          />
        ) : (
          <div className="alert alert-info">No image available for this event.</div>
        )}
      </div>

      <Reviews />

      <div className="mt-4">
        <Link to="/models/activities_events" className="btn btn-secondary me-2">← Back to Activities & Events</Link>
        <Link to="/models/green_spaces" className="btn btn-info">View Green Spaces</Link>
        <Link to="/models/visitor_centers" className="btn btn-success ms-2">View Visitor Centers</Link>
      </div>

      <Footer />
    </>
  );
}

export default Event_Instance;
