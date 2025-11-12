import React, { useState, useEffect, useCallback } from 'react';
import Highlighter from '../components/Highlighter';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BASE_URL } from '../api/config';
import { handleApiResponse } from '../util/handleApiResponse';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const fetchResults = useCallback(async (searchQuery, page = 1, signal) => {
    if (!searchQuery.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(
        `${BASE_URL}/api/search?q=${encodeURIComponent(searchQuery)}&page=${page}`,
        { signal }
      );
      const data = await handleApiResponse(res, 'Failed to fetch search results', '');
      setResults(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Error fetching search results:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    const page = parseInt(params.get('page') || '1', 10);
    if (!q) return;

    setQuery(q);
    const controller = new AbortController();
    fetchResults(q, page, controller.signal);

    return () => controller.abort();
  }, [location.search, fetchResults]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}&page=1`);
    const controller = new AbortController();
    fetchResults(query, 1, controller.signal);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || query;
    navigate(`/search?q=${encodeURIComponent(q)}&page=${newPage}`);
  };

  const renderGreenSpaces = (items) => (
    <div className="row mt-4">
      {items.map((p) => (
        <div key={p.id} className="col-md-4 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">
                <Highlighter text={p.name} query={query} strong />
              </h5>
              <ul className="list-unstyled">
                <li>
                  <strong>Designation:</strong>{' '}
                  <Highlighter text={p.designation || 'N/A'} query={query} />
                </li>
                <li>
                  <strong>Today&apos;s Hours:</strong>{' '}
                  <Highlighter text={p.todayshours || 'Closed'} query={query} />
                </li>
                <li>
                  <strong>Proximity:</strong> {`${p.proximity || 'N/A'} miles`}
                </li>
                <li>
                  <strong>States:</strong>{' '}
                  <Highlighter text={p.state?.replaceAll(',', ', ') || 'N/A'} query={query} />
                </li>
                <li>
                  <strong>Cost:</strong> <Highlighter text={p.cost || 'N/A'} query={query} />
                </li>
              </ul>
            </div>
            <div className="card-footer text-center">
              <Link to={`/models/green_spaces/instances/${p.id}`} className="btn btn-primary">
                View {p.name}
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderVisitorCenters = (items) => (
    <div className="row mt-4">
      {items.map((c) => (
        <div key={c.id} className="col-md-4 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">
                <Highlighter text={c.name} query={query} strong />
              </h5>
              <ul className="list-unstyled">
                <li>
                  <strong>Contact:</strong>{' '}
                  <Highlighter
                    text="N/A"
                    query={query}
                    contact
                    phone={String(c.contactphone)}
                    email={String(c.contactemail)}
                  />
                </li>
                <li>
                  <strong>Today&apos;s Hours:</strong>{' '}
                  <Highlighter text={c.todayshours || 'Closed'} query={query} />
                </li>
                <li>
                  <strong>Proximity:</strong> {`${c.proximity || 'N/A'} miles`}
                </li>
                <li>
                  <strong>State:</strong> <Highlighter text={c.state || 'N/A'} query={query} />
                </li>
                <li>
                  <details className="amenities">
                    <summary className="amenities-summary">
                      <strong>Amenities:</strong>{' '}
                      <span className="amenities-preview">
                        <Highlighter
                          text={String(c.filtered_amenities).replaceAll('\n', ', ') || 'Other'}
                          query={query}
                        />
                      </span>
                    </summary>
                    <Highlighter text={c.filtered_amenities || 'Other'} query={query} pre />
                  </details>
                </li>
              </ul>
            </div>
            <div className="card-footer text-center">
              <Link to={`/models/visitor_centers/instances/${c.id}`} className="btn btn-primary">
                View {c.name}
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderActivitiesEvents = (items) => (
    <div className="row mt-4">
      {items.map((ev) => (
        <div key={ev.id} className="col-md-4 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">
                <Highlighter text={ev.name} query={query} strong />
              </h5>
              <ul className="list-unstyled">
                <li>
                  <strong>Type:</strong> <Highlighter text={ev.type || 'N/A'} query={query} />
                </li>
                <li>
                  <strong>Date:</strong> <Highlighter text={ev.date || 'TBD'} query={query} />
                </li>
                <li>
                  <strong>Proximity:</strong> {`${ev.proximity || 'N/A'} miles`}
                </li>
                <li>
                  <strong>State:</strong> <Highlighter text={ev.state || 'N/A'} query={query} />
                </li>
                <li>
                  <strong>Cost:</strong> <Highlighter text={ev.cost || 'Free'} query={query} />
                </li>
              </ul>
            </div>
            <div className="card-footer text-center">
              <Link to={`/models/activities_events/instances/${ev.id}`} className="btn btn-primary">
                View {ev.name}
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const meta = results?.meta || {};
  const currentPage = meta.page || 1;
  const totalPages = meta.total_pages || 1;

  return (
    <div className="container py-5">
      <h1>Search the Site:</h1>

      <form onSubmit={handleSearch} className="position-relative d-flex mb-4">
        <input
          type="text"
          className="form-control pe-5"
          placeholder="Search all models..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          className="btn position-absolute end-0 top-50 translate-middle-y bg-transparent border-0 pe-3"
          aria-label="Search"
        >
          <i className="fas fa-search text-secondary" />
        </button>
      </form>

      {loading && <p>Loading...</p>}

      {!loading && results && results['all']?.length < 1 && <p>No results found.</p>}

      {results && (
        <>
          {results['green-spaces']?.items?.length > 0 && (
            <>
              <h2>Green Spaces</h2>
              {renderGreenSpaces(results['green-spaces'].items)}
            </>
          )}
          {results['visitor-centers']?.items?.length > 0 && (
            <>
              <h2>Visitor Centers</h2>
              {renderVisitorCenters(results['visitor-centers'].items)}
            </>
          )}
          {results['activities-events']?.items?.length > 0 && (
            <>
              <h2>Activities & Events</h2>
              {renderActivitiesEvents(results['activities-events'].items)}
            </>
          )}

          <div className="d-flex justify-content-center align-items-center mt-4">
            <button
              className="btn btn-secondary m-2"
              onClick={() => handlePageChange(1)}
              disabled={currentPage <= 1}
            >
              «
            </button>
            <button
              className="btn btn-secondary m-2"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              ← Previous
            </button>
            <p className="m-4 text-center">
              Page {currentPage} of {totalPages}
            </p>
            <button
              className="btn btn-secondary m-2"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next →
            </button>
            <button
              className="btn btn-secondary m-2"
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage >= totalPages}
            >
              »
            </button>
          </div>
        </>
      )}
    </div>
  );
}
