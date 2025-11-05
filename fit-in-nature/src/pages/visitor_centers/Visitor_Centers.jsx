// TODO check code
import React from 'react';
import { Link } from 'react-router-dom';
import { useModel } from '../../util/useModel';
import { US_STATE_ABBRS, VC_CANON_AMENITIES } from '../../contants';
import Highlighter from '../../components/Highlighter';
import ModelControls from '../../components/ModelControls';

export default function Visitor_Centers() {
  const model = 'visitor-centers';
  const m = useModel({
    model,
    modelOptions: { states: US_STATE_ABBRS, amenities: VC_CANON_AMENITIES },
  });

  return (
    <div className="container py-5">
      <h1>Visitor Centers</h1>

      {m.loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading visitor centers...</p>
        </div>
      ) : (
        <>
          <ModelControls m={m} model={model} totalLabel="Total visitor centers:" />

          <div className="row mt-5">
            {m.instances.length < 1 ? (
              <p>No visitor centers found.</p>
            ) : (
              m.instances.map((c) => (
                <div key={c.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <Highlighter text={c.name} query={m.searchTerm} strong />
                      </h5>
                      <ul className="list-unstyled">
                        <li>
                          <strong>Contact: </strong>
                          <Highlighter
                            text={'N/A'}
                            query={m.searchTerm}
                            contact
                            phone={String(c.contactphone)}
                            email={String(c.contactemail)}
                          />
                        </li>
                        <li>
                          {/* eslint-disable-next-line react/no-unescaped-entities */}
                          <strong>Today's Hours:</strong>{' '}
                          <Highlighter text={c.todayshours || 'Closed'} query={m.searchTerm} />
                        </li>
                        <li>
                          <strong>Proximity: </strong>
                          {(c.proximity || 'N/A') + ' miles'}
                        </li>
                        <li>
                          <strong>State:</strong>{' '}
                          <Highlighter text={c.state || 'N/A'} query={m.searchTerm} />
                        </li>
                        <li>
                          <details className="amenities">
                            <summary className="amenities-summary">
                              <strong>Amenities:</strong>{' '}
                              <span className="amenities-preview">
                                <Highlighter
                                  text={
                                    String(c.filtered_amenities).replaceAll('\n', ', ') || 'Other'
                                  }
                                  query={m.searchTerm}
                                />
                              </span>
                            </summary>
                            <Highlighter
                              text={c.filtered_amenities || 'Other'}
                              query={m.searchTerm}
                              pre
                            />
                          </details>
                        </li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`/models/visitor_centers/instances/${c.id}`}
                        className="btn btn-primary"
                      >
                        View {c.name}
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
