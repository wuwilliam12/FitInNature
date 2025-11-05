import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Reviews from '../../../components/Reviews/Reviews';
import BookmarksIcons from '../../../components/BookmarksIcons/BookmarksIcons';
import Media from '../../../components/Media';
import ForecastCard from '../../../components/ForecastCard';
import TransitRoutes from '../../../components/TransitRoutes';

const API_BASE =
  process.env.NODE_ENV === 'production'
    ? 'https://cs373-backend.fitinnature.me'
    : 'http://localhost:8080';

async function fetchEventById(id) {
  const url = `${API_BASE}/api/activities-events?id=${id}&include_related=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function Activity_Event_Instance() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoadingEvent(true);
      try {
        const id = eventId;
        if (!id) throw new Error('not found');
        const data = await fetchEventById(id);
        if (!cancelled) setEvent(data);
      } catch {
        if (!cancelled) setEvent(null);
      } finally {
        if (!cancelled) setLoadingEvent(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [eventId]);

  if (loadingEvent) {
    return (
      <>
        <div className="container py-5 text-center">
          <div className="spinner-border" role="status" />
          <p>Loading activities/events…</p>
        </div>
      </>
    );
  }

  if (!event) {
    return (
      <>
        <div className="container py-5">
          <p>No activities/event found.</p>
        </div>
      </>
    );
  }

  const relatedPark = event?.related?.green_space || null;
  const relatedCenters = event?.related?.visitor_centers || [];
  const phone = event.contactphone && event.contactphone !== 'N/A' ? event.contactphone : null;
  const email = event.contactemail && event.contactemail !== 'N/A' ? event.contactemail : null;
  const today = new Date().toISOString().split('T')[0];

  return (
    <>
      <div className="container py-5">
        <div className="row">
          <div className="col-9">
            <h1>{event.name}</h1>
          </div>
          <div className="col-3 d-flex justify-content-end">
            <BookmarksIcons eventId={event.id} />
          </div>
        </div>

        <p>
          <strong>Type:</strong> {event.type || 'N/A'}
        </p>
        <p>
          <strong>State:</strong> {event.state || 'N/A'}
        </p>
        <p>
          <strong>Date:</strong> {event.date || 'TBD'}
        </p>
        <p>
          <strong>Time:</strong> {event.time || 'TBD'}
        </p>
        <p>
          <strong>Cost:</strong> {event.priceLabel || event.cost || 'N/A'}
        </p>
        <p>
          <strong>Phone Number: </strong>
          {phone ? <a href={`tel:${phone}`}>{phone}</a> : 'N/A'}
        </p>
        <p>
          <strong>Email Address: </strong>
          {email ? <a href={`mailto:${email}`}>{email}</a> : 'N/A'}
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
              <strong>No green space listed for this activitiy/event.</strong>
            </p>
          )}
        </div>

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
            <strong>No visitor centers listed for this activitiy/event.</strong>
          </p>
        )}

        {event.date === today ? (
          <div>
            <hr />
            {event.date === today &&
            event.latitude &&
            event.longitude &&
            event.latitude !== 'N/A' &&
            event.longitude !== 'N/A' ? (
              <ForecastCard lat={event.latitude} lon={event.longitude} />
            ) : (
              <div className="alert alert-warning mt-3">
                No forecast available for this activity/event.
              </div>
            )}
          </div>
        ) : (
          <p></p>
        )}

        <hr />
        <h4>Description</h4>
        {/* Removes html elements */}
        <div dangerouslySetInnerHTML={{ __html: event.description || 'N/A' }} />

        <hr />
        <h4>Additional Links</h4>
        <p>
          <strong>More info:</strong>{' '}
          {event.infourl ? (
            <a href={event.infourl} target="_blank" rel="noreferrer">
              Click here
            </a>
          ) : (
            'N/A'
          )}
        </p>
        <p>
          <strong>Registration:</strong>{' '}
          {event.regresurl ? (
            <a href={event.regresurl} target="_blank" rel="noreferrer">
              Click here
            </a>
          ) : (
            'N/A'
          )}
        </p>

        <hr />
        <TransitRoutes model={event} />

        <hr />

        <br />
        {event.image && event.image !== 'N/A' ? (
          <Media
            showImg={{ display: event.image ? 'block' : 'none' }}
            imgSrc={event.image && event.image !== 'N/A' ? event.image : ''}
          />
        ) : (
          <div className="alert alert-info">
            <p>No image available for this activity/event.</p>
          </div>
        )}

        {event.mapurl && event.mapurl !== 'N/A' ? (
          <Media
            showMap={{ display: event.mapurl ? 'block' : 'none' }}
            mapSrc={event.mapurl && event.mapurl !== 'N/A' ? event.mapurl : ''}
          />
        ) : (
          <div className="alert alert-info">
            <p>No map available for this activity/event.</p>
          </div>
        )}
      </div>

      <Reviews targetType="event" targetId={event.id} />

      <div className="mt-4">
        <Link to="/models/activities_events" className="btn btn-secondary me-2">
          ← Back to Activities / Events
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

export default Activity_Event_Instance;
