import { Link } from "react-router-dom";
import EventForm from "../components/EventForm";
import { BookmarksIcons } from "../ProfilePage";
import { useLoader } from "../utils/useLoader";
import { useState, useMemo, useEffect } from "react";
import { AE_KNOWN_TYPES, US_STATE_ABBRS } from "../../contants";
import Highlighter from "../components/Highlighter";
import ModelControls from "../components/ModelControls";

function Events() {
  const [fd, setFd] = useState({ cost: "", open_today: "", contacts: "", extra: {} });

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const {
    instances: events,
    loading,
    sort, setSort,
    order, setOrder,
    costFilter, setCostFilter,
    zip, setZip,
    page, setPage,
    totalPages, totalItems,
  } = useLoader({
    model: "activities-events",
    extra: {
      ...fd.extra,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    },
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, setPage]);

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-6"><h1>Activities / Events</h1></div>
        <div className="col-6 d-flex justify-content-end"><EventForm /></div>
      </div>

      {loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading activities/events...</p>
        </div>
      ) : (
        <>
          {/* Controls */}
          <ModelControls
            model="activities-events"
            totalLabel="Total activities/events:"
            totalItems={totalItems}
            sort={sort} setSort={setSort}
            order={order} setOrder={setOrder}
            searchTerm={searchTerm} setSearchTerm={setSearchTerm}
            zip={zip} setZip={setZip}
            setFd={setFd}
            setCostFilter={setCostFilter}
            setTodayFilter={() => {}}           // not used for AE
            setContactsFilter={() => {}}        // not used for AE
            modelOptions={{ types: AE_KNOWN_TYPES, states: US_STATE_ABBRS }}
            initialCost={costFilter}
            initialToday=""
            initialContacts=""
          />
          
          {/* Grid */}
          <div className="row">
            {events.length < 1 ? (
              <p>No activities/events found.</p>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="col-md-4 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title row">
                        <div className="col-9">
                          <Highlighter text={ev.name} query={debouncedSearch} strong={true}/>
                        </div>
                        <div className="col-3 d-flex justify-content-end">
                          <BookmarksIcons eventId={ev.id} />
                        </div>
                      </h5>
                      <ul className="list-unstyled">
                        <li><strong>Type:</strong> <Highlighter text={ev.type || "N/A"} query={debouncedSearch} /></li>
                        <li><strong>Date:</strong> <Highlighter text={ev.date || "TBD"} query={debouncedSearch} /></li>
                        <li><strong>Proximity: </strong>{(ev.proximity || "N/A") + " miles"}</li>
                        <li><strong>State:</strong> <Highlighter text={ev.state || "N/A"} query={debouncedSearch} /></li>
                        <li><strong>Cost:</strong> <Highlighter text={ev.cost || "Free"} query={debouncedSearch} /></li>
                        
                      </ul>
                    </div>
                    <div className="card-footer text-center">
                      <Link to={`/models/activities_events/instances/${ev.id}`} className="btn btn-primary">
                        View {ev.name}
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          <div className="d-flex justify-content-center align-items-center mt-4 gap-2">
            <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(1)}>« Start</button>
            <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>‹ Prev</button>
            <span className="mx-2">Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
            <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next ›</button>
            <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>End »</button>
          </div>
        </>
      )}
    </div>
  );
}

export default Events;
