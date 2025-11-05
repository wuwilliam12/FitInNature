// TODO check code
import React from 'react';
import { Link } from 'react-router-dom';
import { useModel } from '../../util/useModel';
import { US_STATE_ABBRS, GS_DESIGNATIONS } from '../../contants';
import Highlighter from '../../components/Highlighter';
import ModelControls from '../../components/ModelControls';

export default function Green_Spaces() {
  const model = 'green-spaces';
  const m = useModel({
    model,
    modelOptions: { states: US_STATE_ABBRS, designations: GS_DESIGNATIONS },
  });

  return (
    <div className="container py-5">
      <h1>Green Spaces</h1>

      {m.loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading green spaces...</p>
        </div>
      ) : (
        <>
          <ModelControls m={m} model={model} totalLabel="Total green spaces:" />

          <div className="row mt-5">
            {m.instances.length < 1 ? (
              <p>No green spaces found.</p>
            ) : (
              m.instances.map((p) => (
                <div key={p.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <Highlighter text={p.name} query={m.searchTerm} strong />
                      </h5>
                      <ul className="list-unstyled">
                        <li>
                          <strong>Designation:</strong>{' '}
                          <Highlighter text={p.designation || 'N/A'} query={m.searchTerm} />
                        </li>
                        <li>
                          {/* eslint-disable-next-line react/no-unescaped-entities */}
                          <strong>Today's Hours:</strong>{' '}
                          <Highlighter text={p.todayshours || 'Closed'} query={m.searchTerm} />
                        </li>
                        <li>
                          <strong>Proximity: </strong>
                          {(p.proximity || 'N/A') + ' miles'}
                        </li>
                        <li>
                          <strong>States:</strong>{' '}
                          <Highlighter
                            text={p.state?.replaceAll(',', ', ') || 'N/A'}
                            query={m.searchTerm}
                          />
                        </li>
                        <li>
                          <strong>Cost:</strong>{' '}
                          <Highlighter text={p.cost || 'N/A'} query={m.searchTerm} />
                        </li>
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link
                        to={`/models/green_spaces/instances/${p.id}`}
                        className="btn btn-primary"
                      >
                        View {p.name}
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
