import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Reviews from '../../../components/Reviews/Reviews';
import ForecastCard from '../../../components/ForecastCard';
import Media from '../../../components/Media';
import TransitRoutes from '../../../components/TransitRoutes';

const API_BASE =
  process.env.NODE_ENV === 'production'
    ? 'https://cs373-backend.fitinnature.me'
    : 'http://localhost:8080';

async function fetchSpaceById(id) {
  const url = `${API_BASE}/api/green-spaces?id=${id}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function Green_Space_Instance() {
  const { spaceId } = useParams();
  const [space, setSpace] = useState(null);
  const [loadingSpace, setLoadingSpace] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoadingSpace(true);
      try {
        if (!spaceId) throw new Error('not found');
        const data = await fetchSpaceById(spaceId);
        if (!cancelled) setSpace(data);
      } catch {
        if (!cancelled) setSpace(null);
      } finally {
        if (!cancelled) setLoadingSpace(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [spaceId]);

  if (loadingSpace) {
    return (
      <>
        <div className="container py-5 text-center">
          <div className="spinner-border" role="status" />
          <p>Loading green spaces…</p>
        </div>
      </>
    );
  }

  if (!space) {
    return (
      <>
        <div className="container py-5">
          <p>No green spaces found.</p>
        </div>
      </>
    );
  }

  const relatedCenters = space?.related?.visitor_centers || [];
  const relatedEvents = space?.related?.events || [];
  const activities =
    (space.activities || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean) || 'N/A';
  const topics =
    (space.topics || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean) || 'N/A';

  return (
    <>
      <div className="container py-5">
        <h1>{space.name}</h1>
        <p>
          <strong>Designation:</strong> {space.designation || 'N/A'}
        </p>
        <p>
          <strong>Address:</strong> {space.address || 'N/A'}
        </p>
        <p>
          <strong>States:</strong> {space.state || 'N/A'}
        </p>
        <p>
          <strong>Cost:</strong> {space.cost || 'N/A'}
        </p>
        <p>
          <strong>Hours of Operation:</strong>
          <pre style={{ margin: 0 }}>{space.hours || 'N/A'}</pre>
        </p>
        <p>
          <strong>Phone Number: </strong>
          {space.contactphone !== 'N/A' ? (
            <a href={`tel:${space.contactphone}`}>{space.contactphone}</a>
          ) : (
            'N/A'
          )}
        </p>
        <p>
          <strong>Email Address: </strong>
          {space.contactemail !== 'N/A' ? (
            <a href={`mailto:${space.contactemail}`}>{space.contactemail}</a>
          ) : (
            'N/A'
          )}
        </p>

        <p>
          <strong>Website:</strong>{' '}
          {space.url ? (
            <a href={space.url} target="_blank" rel="noreferrer">
              Click here
            </a>
          ) : (
            'N/A'
          )}
        </p>

        <hr />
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
            <strong>No activities/events listed for this green space.</strong>
          </p>
        )}

        <h4 className="mt-4">Related Visitor Centers</h4>
        {relatedCenters.length > 0 ? (
          <ul className="list-unstyled">
            {relatedCenters.map((vc) => (
              <li key={vc.id} className="mb-2">
                <Link
                  to={`/models/visitor_centers/instances/${vc.id}`}
                  className="btn btn-outline-secondary btn-sm"
                >
                  {vc.name}
                </Link>
                {vc.address ? <span className="ms-2 text-muted">{vc.address}</span> : ''}
              </li>
            ))}
          </ul>
        ) : (
          <p>
            <strong>No visitor centers listed for this green space.</strong>
          </p>
        )}

        <hr />
        {space.latitude &&
        space.longitude &&
        space.latitude !== 'N/A' &&
        space.longitude !== 'N/A' ? (
          <ForecastCard lat={space.latitude} lon={space.longitude} />
        ) : (
          <div className="alert alert-warning mt-3">
            No forecast available for this green space.
          </div>
        )}

        <hr />
        <h4>Description</h4>
        <p>{space.description || 'N/A'}</p>

        <hr />
        <h4>Activities</h4>
        <ul
          className="list-unstyled d-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.25rem 1rem',
          }}
        >
          {activities.map((item, i) => (
            <li key={i} className="mb-1">
              {item}
            </li>
          ))}
        </ul>

        <hr />
        <h4>Topics</h4>
        <ul
          className="list-unstyled d-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.25rem 1rem',
          }}
        >
          {topics.map((item, i) => (
            <li key={i} className="mb-1">
              {item}
            </li>
          ))}
        </ul>

        <hr />
        <h4>Directions</h4>
        <p>
          <strong>Information:</strong> {space.directions || 'N/A'}
        </p>
        <p>
          <strong>Link:</strong>{' '}
          {space.directionsurl ? (
            <a href={space.directionsurl} target="_blank" rel="noreferrer">
              Click here
            </a>
          ) : (
            'N/A'
          )}
        </p>

        <hr />
        <TransitRoutes model={space} />

        <hr />
        <br />
        {space.image && space.image !== 'N/A' ? (
          <Media
            showImg={{ display: space.image ? 'block' : 'none' }}
            imgSrc={space.image && space.image !== 'N/A' ? space.image : ''}
          />
        ) : (
          <div className="alert alert-info">
            <p>No image available for this green space.</p>
          </div>
        )}

        {space.mapurl && space.mapurl !== 'N/A' ? (
          <Media
            showMap={{ display: space.mapurl ? 'block' : 'none' }}
            mapSrc={space.mapurl && space.mapurl !== 'N/A' ? space.mapurl : ''}
          />
        ) : (
          <div className="alert alert-info">
            <p>No map available for this green space.</p>
          </div>
        )}
      </div>

      <Reviews targetType="green_space" targetId={space.id} />

      <div className="mt-4">
        <Link to="/models/green_spaces" className="btn btn-secondary me-2">
          ← Back to Green Spaces
        </Link>
        <Link to="/models/visitor_centers" className="btn btn-success me-2">
          View Visitor Centers
        </Link>
        <Link to="/models/activities_events" className="btn btn-info">
          View Activities / Events
        </Link>
      </div>
    </>
  );
}

export default Green_Space_Instance;
