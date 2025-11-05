// TODO check code
import React from 'react';
import { Link } from 'react-router-dom';
import { useModel } from '../../util/useModel';
import { AE_KNOWN_TYPES, US_STATE_ABBRS } from '../../contants';
import Highlighter from '../../components/Highlighter';
import ModelControls from '../../components/ModelControls';
import EventForm from '../../components/ActivitiesEventsForm/EventForm';
import BookmarksIcons from '../../components/BookmarksIcons/BookmarksIcons';

export default function Activities_Events() {
  const model = 'activities-events';
  const m = useModel({
    model,
    modelOptions: { types: AE_KNOWN_TYPES, states: US_STATE_ABBRS },
  });

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-6">
          <h1>Activities / Events</h1>
        </div>
        <div className="col-6 d-flex justify-content-end">
          <EventForm />
        </div>
      </div>

      {m.loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading activities/events...</p>
        </div>
      ) : (
        <>
          <ModelControls m={m} model={model} totalLabel="Total activities/events:" />

          <div className="row mt-5">
            {m.instances.length < 1 ? (
              <p>No activities/events found.</p>
            ) : (
              m.instances.map((ev) => (
                <div key={ev.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title row">
                        <div className="col-9">
                          <Highlighter text={ev.name} query={m.searchTerm} strong />
                        </div>
                        <div className="col-3 d-flex justify-content-end">
                          <BookmarksIcons eventId={ev.id} />
                        </div>
                      </h5>
                      <ul className="list-unstyled">
                        <li>
                          <strong>Type:</strong>{' '}
                          <Highlighter text={ev.type || 'N/A'} query={m.searchTerm} />
                        </li>
                        <li>
                          <strong>Date:</strong>{' '}
                          <Highlighter text={ev.date || 'TBD'} query={m.searchTerm} />
                        </li>
                        <li>
                          <strong>Proximity: </strong>
                          {(ev.proximity || 'N/A') + ' miles'}
                        </li>
                        <li>
                          <strong>State:</strong>{' '}
                          <Highlighter text={ev.state || 'N/A'} query={m.searchTerm} />
                        </li>
                        <li>
                          <strong>Cost:</strong>{' '}
                          <Highlighter text={ev.cost || 'Free'} query={m.searchTerm} />
                        </li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`/models/activities_events/instances/${ev.id}`}
                        className="btn btn-primary"
                      >
                        View {ev.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="d-flex justify-content-center align-items-center mt-4 gap-2">
            <button
              className="btn btn-outline-secondary"
              disabled={m.page <= 1}
              onClick={() => m.setPage(1)}
            >
              « Start
            </button>
            <button
              className="btn btn-outline-secondary"
              disabled={m.page <= 1}
              onClick={() => m.setPage((p) => Math.max(1, p - 1))}
            >
              ‹ Prev
            </button>
            <span className="mx-2">
              Page <strong>{m.page}</strong> of <strong>{m.totalPages}</strong>
            </span>
            <button
              className="btn btn-outline-secondary"
              disabled={m.page >= m.totalPages}
              onClick={() => m.setPage((p) => Math.min(m.totalPages, p + 1))}
            >
              Next ›
            </button>
            <button
              className="btn btn-outline-secondary"
              disabled={m.page >= m.totalPages}
              onClick={() => m.setPage(m.totalPages)}
            >
              End »
            </button>
          </div>
        </>
      )}
    </div>
  );
}
