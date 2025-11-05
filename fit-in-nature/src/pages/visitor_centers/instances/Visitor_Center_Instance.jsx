import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Media from '../../../components/Media';
import ForecastCard from '../../../components/ForecastCard';
import TransitRoutes from '../../../components/TransitRoutes';

const API_BASE =
  process.env.NODE_ENV === 'production'
    ? 'https://cs373-backend.fitinnature.me'
    : 'http://localhost:8080';

async function fetchCenterById(id) {
  const url = `${API_BASE}/api/visitor-centers?id=${id}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

function Visitor_Center_Instance() {
  const { centerId } = useParams();
  const [center, setCenter] = useState(null);
  const [loadingCenter, setLoadingCenter] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoadingCenter(true);
      try {
        if (!centerId) throw new Error('not found');
        const data = await fetchCenterById(centerId);
        if (!cancelled) setCenter(data);
      } catch {
        if (!cancelled) setCenter(null);
      } finally {
        if (!cancelled) setLoadingCenter(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [centerId]);

  if (loadingCenter) {
    return (
      <>
        <div className="container py-5 text-center">
          <div className="spinner-border" role="status" />
          <p>Loading visitor center…</p>
        </div>
      </>
    );
  }

  if (!center) {
    return (
      <>
        <div className="container py-5">
          <p>No visitor centers found.</p>
        </div>
      </>
    );
  }

  const relatedPark = center?.related?.green_space || null;
  const relatedEvents = center?.related?.events || [];
  const amenities = (center.amenities || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

  return (
    <>
      <div className="container py-5">
        <h1>{center.name}</h1>
        <p>
          <strong>Address:</strong> {center.address || 'N/A'}
        </p>
        <p>
          <strong>State:</strong> {center.state || 'N/A'}
        </p>
        <p>
          <strong>Hours:</strong>
          <pre style={{ margin: 0 }}>{center.hours || 'See website for details'}</pre>
        </p>
        <p>
          <strong>Phone Number: </strong>
          {center.contactphone !== 'N/A' ? (
            <a href={`tel:${center.contactphone}`}>{center.contactphone}</a>
          ) : (
            'N/A'
          )}
        </p>
        <p>
          <strong>Email Address: </strong>
          {center.contactemail !== 'N/A' ? (
            <a href={`mailto:${center.contactemail}`}>{center.contactemail}</a>
          ) : (
            'N/A'
          )}
        </p>

        <p>
          <strong>Website:</strong>{' '}
          {center.url ? (
            <a href={center.url} target="_blank" rel="noreferrer">
              Click here
            </a>
          ) : (
            'N/A'
          )}
        </p>

        <hr />
        <h4 className="mt-4">Related Green Space</h4>
        <div className="mt-3">
          {relatedPark ? (
            <p>
              <Link
                to={`/models/green_spaces/instances/${relatedPark.id}`}
                className="btn btn-outline-success btn-sm ms-2"
              >
                {relatedPark.name}
              </Link>
              {relatedPark.address ? (
                <span className="ms-2 text-muted">{relatedPark.address}</span>
              ) : (
                ''
              )}
            </p>
          ) : (
            <p>
              <strong>No green space listed for this visitor center.</strong>
            </p>
          )}
        </div>

        <h4 className="mt-4">Related Activities/Events</h4>
        {relatedEvents.length > 0 ? (
          <ul className="list-unstyled">
            {relatedEvents.map((ev) => (
              <li key={ev.id} className="mb-2">
                {ev.date ? <span className="ms-2 text-muted">{ev.date}</span> : null}
                {': '}
                <Link
                  to={`/models/activities_events/instances/${ev.id}`}
                  className="btn btn-outline-primary btn-sm"
                >
                  {ev.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            <strong>No activitie/events listed for this visitor center.</strong>
          </p>
        )}

        <hr />
        {center.latitude &&
        center.longitude &&
        center.latitude !== 'N/A' &&
        center.longitude !== 'N/A' ? (
          <ForecastCard lat={center.latitude} lon={center.longitude} />
        ) : (
          <div className="alert alert-warning mt-3">
            No forecast available for this visitor center.
          </div>
        )}

        <hr />
        <h4>Description</h4>
        <p>{center.description || 'N/A'}</p>

        <hr />
        <h4>Amenities</h4>
        {amenities.map ? (
          <ul
            className="list-unstyled d-grid"
            style={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.25rem 1rem',
            }}
          >
            {amenities.map((item, i) => (
              <li key={i} className="mb-1">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p>N/A</p>
        )}

        <hr />
        <h4>Directions</h4>
        <p>
          <strong>Information:</strong> {center.directions || 'N/A'}
        </p>
        <p>
          <strong>Link:</strong>{' '}
          {center.directionsurl ? (
            <a href={center.directionsurl} target="_blank" rel="noreferrer">
              Click here
            </a>
          ) : (
            'N/A'
          )}
        </p>

        <hr />
        <TransitRoutes model={center} />

        <hr />
        <br />
        {center.image && center.image !== 'N/A' ? (
          <Media
            showImg={{ display: center.image ? 'block' : 'none' }}
            imgSrc={center.image && center.image !== 'N/A' ? center.image : ''}
          />
        ) : (
          <div className="alert alert-info">
            <p>No image available for this visitor center.</p>
          </div>
        )}

        {center.mapurl && center.mapurl !== 'N/A' ? (
          <Media
            showMap={{ display: center.mapurl ? 'block' : 'none' }}
            mapSrc={center.mapurl && center.mapurl !== 'N/A' ? center.mapurl : ''}
          />
        ) : (
          <div className="alert alert-info">
            <p>No map available for this visitor center.</p>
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
          View Activities / Events
        </Link>
      </div>
    </>
  );
}

export default Visitor_Center_Instance;
