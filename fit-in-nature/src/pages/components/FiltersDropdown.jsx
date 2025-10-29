import { useState, useRef, useEffect } from "react";

// Helpers
function mapValues(obj, fn) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v, k)]));
}

export default function FiltersDropdown({ filters, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    function onDocClick(e) {
      if (!ref.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const toggle = (path) => (e) => {
    const [group, key] = path;
    onChange((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: !prev[group][key] },
    }));
  };

  const allCost =
    filters.cost.paid && filters.cost.free ? "All" :
    filters.cost.paid ? "Paid" :
    filters.cost.free ? "Free" : "None";

  const selectedStates = Object.entries(filters.states)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const selectedActs = Object.entries(filters.activities)
    .filter(([, v]) => v)
    .map(([k]) => k);

  return (
    <div className="position-relative d-inline-block" ref={ref}>
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={() => setOpen((o) => !o)}
      >
        Filters
        <span className="ms-2 small text-muted">
          Cost: {allCost}
          {selectedStates.length ? ` • States: ${selectedStates.join(", ")}` : ""}
          {selectedActs.length ? ` • Activities: ${selectedActs.join(", ")}` : ""}
        </span>
      </button>

      {open && (
        <div
          className="shadow rounded p-3 mt-2 bg-white"
          style={{ position: "absolute", zIndex: 1000, minWidth: 320 }}
        >
          {/* Cost */}
          <section className="mb-3">
            <div className="fw-bold mb-2">Cost</div>
            <div className="form-check">
              <input
                id="cost-paid"
                className="form-check-input"
                type="checkbox"
                checked={filters.cost.paid}
                onChange={toggle(["cost", "paid"])}
              />
              <label className="form-check-label" htmlFor="cost-paid">
                Paid
              </label>
            </div>
            <div className="form-check">
              <input
                id="cost-free"
                className="form-check-input"
                type="checkbox"
                checked={filters.cost.free}
                onChange={toggle(["cost", "free"])}
              />
              <label className="form-check-label" htmlFor="cost-free">
                Free
              </label>
            </div>
          </section>

          {/* States */}
          <section className="mb-3">
            <div className="fw-bold mb-2">States</div>
            {Object.keys(filters.states).map((st) => (
              <div className="form-check" key={st}>
                <input
                  id={`state-${st}`}
                  className="form-check-input"
                  type="checkbox"
                  checked={filters.states[st]}
                  onChange={toggle(["states", st])}
                />
                <label className="form-check-label" htmlFor={`state-${st}`}>
                  {st}
                </label>
              </div>
            ))}
          </section>

          {/* Activities */}
          <section className="mb-3">
            <div className="fw-bold mb-2">Activities</div>
            {Object.keys(filters.activities).map((act) => (
              <div className="form-check" key={act}>
                <input
                  id={`act-${act}`}
                  className="form-check-input"
                  type="checkbox"
                  checked={filters.activities[act]}
                  onChange={toggle(["activities", act])}
                />
                <label className="form-check-label" htmlFor={`act-${act}`}>
                  {act}
                </label>
              </div>
            ))}
          </section>

          <div className="d-flex gap-2">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() =>
                onChange((prev) => ({
                  cost: { paid: true, free: true }, // reset to "all"
                  states: mapValues(prev.states, () => false),
                  activities: mapValues(prev.activities, () => false),
                }))
              }
            >
              Clear
            </button>
            <button className="btn btn-sm btn-primary" onClick={() => setOpen(false)}>
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}