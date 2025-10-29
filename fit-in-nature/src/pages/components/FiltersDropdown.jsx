import { useState, useRef, useEffect } from "react";
import { SearchableMultiSelect } from "./SearchableMultiSelect";

// Helpers
function mapValues(obj, fn) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v, k)]));
}

export const US_STATES = [
  { value: "AL", label: "Alabama" }, { value: "AK", label: "Alaska" },
  { value: "AZ", label: "Arizona" }, { value: "AR", label: "Arkansas" },
  { value: "CA", label: "California" }, { value: "CO", label: "Colorado" },
  { value: "CT", label: "Connecticut" }, { value: "DE", label: "Delaware" },
  { value: "FL", label: "Florida" }, { value: "GA", label: "Georgia" },
  { value: "HI", label: "Hawaii" }, { value: "ID", label: "Idaho" },
  { value: "IL", label: "Illinois" }, { value: "IN", label: "Indiana" },
  { value: "IA", label: "Iowa" }, { value: "KS", label: "Kansas" },
  { value: "KY", label: "Kentucky" }, { value: "LA", label: "Louisiana" },
  { value: "ME", label: "Maine" }, { value: "MD", label: "Maryland" },
  { value: "MA", label: "Massachusetts" }, { value: "MI", label: "Michigan" },
  { value: "MN", label: "Minnesota" }, { value: "MS", label: "Mississippi" },
  { value: "MO", label: "Missouri" }, { value: "MT", label: "Montana" },
  { value: "NE", label: "Nebraska" }, { value: "NV", label: "Nevada" },
  { value: "NH", label: "New Hampshire" }, { value: "NJ", label: "New Jersey" },
  { value: "NM", label: "New Mexico" }, { value: "NY", label: "New York" },
  { value: "NC", label: "North Carolina" }, { value: "ND", label: "North Dakota" },
  { value: "OH", label: "Ohio" }, { value: "OK", label: "Oklahoma" },
  { value: "OR", label: "Oregon" }, { value: "PA", label: "Pennsylvania" },
  { value: "RI", label: "Rhode Island" }, { value: "SC", label: "South Carolina" },
  { value: "SD", label: "South Dakota" }, { value: "TN", label: "Tennessee" },
  { value: "TX", label: "Texas" }, { value: "UT", label: "Utah" },
  { value: "VT", label: "Vermont" }, { value: "VA", label: "Virginia" },
  { value: "WA", label: "Washington" }, { value: "WV", label: "West Virginia" },
  { value: "WI", label: "Wisconsin" }, { value: "WY", label: "Wyoming" },
];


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

            <SearchableMultiSelect
            label="States"
            options={US_STATES}
            selected={filters.states}
            onToggle={(val) =>
                onChange((prev) => ({
                ...prev,
                states: { ...prev.states, [val]: !prev.states[val] },
                }))
            }
            minChars={1} // optional
            />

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

// export default function FiltersDropdown({ model, filterNames, loadOptions, onChange }) {
//   const [open, setOpen] = useState(false);
//   const [optionsByFilter, setOptionsByFilter] = useState({});     // {cost: ["paid","free"], ...}
//   const [selectedMap, setSelectedMap] = useState({});             // {cost: {paid:true, free:true}, ...}
//   const [loading, setLoading] = useState(false);
//   const ref = useRef(null);

//   // Close on outside click
//   useEffect(() => {
//     function onDocClick(e) { if (!ref.current?.contains(e.target)) setOpen(false); }
//     document.addEventListener("mousedown", onDocClick);
//     return () => document.removeEventListener("mousedown", onDocClick);
//   }, []);

//   // Load all filter options once (you can lazy-load if you prefer)
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       setLoading(true);
//       try {
//         const entries = await Promise.all(
//           filterNames.map(async (name) => [name, await loadOptions(model, name)])
//         );
//         if (cancelled) return;

//         // Build full options map and default ALL checked
//         const opts = Object.fromEntries(entries);
//         const selected = {};
//         for (const [name, arr] of Object.entries(opts)) {
//           selected[name] = arr.reduce((acc, v) => ((acc[v] = true), acc), {});
//         }
//         setOptionsByFilter(opts);
//         setSelectedMap(selected);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     })();
//     return () => { cancelled = true; };
//   }, [model, filterNames, loadOptions]);

//   // Emit compact selected {filter: [values]} whenever it changes
//   const selectedValues = useMemo(() => {
//     const out = {};
//     for (const name of Object.keys(selectedMap)) {
//       out[name] = Object.entries(selectedMap[name])
//         .filter(([, checked]) => checked)
//         .map(([v]) => v);
//     }
//     return out;
//   }, [selectedMap]);

//   useEffect(() => {
//     if (Object.keys(selectedValues).length) onChange?.(selectedValues);
//   }, [selectedValues, onChange]);

//   const toggle = (filter, value) => {
//     setSelectedMap((prev) => ({
//       ...prev,
//       [filter]: { ...prev[filter], [value]: !prev[filter][value] },
//     }));
//   };

//   const setAllFor = (filter, checked) => {
//     setSelectedMap((prev) => ({
//       ...prev,
//       [filter]: Object.fromEntries(Object.keys(prev[filter]).map((v) => [v, checked])),
//     }));
//   };

//   const resetAll = () => {
//     setSelectedMap((prev) => {
//       const next = {};
//       for (const [name, map] of Object.entries(prev)) {
//         next[name] = Object.fromEntries(Object.keys(map).map((v) => [v, true]));
//       }
//       return next;
//     });
//   };

//   const clearAll = () => {
//     setSelectedMap((prev) => {
//       const next = {};
//       for (const [name, map] of Object.entries(prev)) {
//         next[name] = Object.fromEntries(Object.keys(map).map((v) => [v, false]));
//       }
//       return next;
//     });
//   };

//   const summary = useMemo(() => {
//     // Example: "Cost: All • States: TX,CA • Activities: Hiking(3)"
//     const parts = [];
//     for (const name of filterNames) {
//       const opts = optionsByFilter[name] || [];
//       const sel = selectedValues[name] || [];
//       if (!opts.length) continue;
//       const label =
//         sel.length === opts.length
//           ? "All"
//           : sel.length
//           ? sel.slice(0, 3).join(", ") + (sel.length > 3 ? ` (+${sel.length - 3})` : "")
//           : "None";
//       parts.push(`${titleCase(name)}: ${label}`);
//     }
//     return parts.join(" • ");
//   }, [filterNames, optionsByFilter, selectedValues]);

//   return (
//     <div className="position-relative d-inline-block" ref={ref}>
//       <button
//         type="button"
//         className="btn btn-outline-secondary"
//         onClick={() => setOpen((o) => !o)}
//         disabled={loading}
//       >
//         {loading ? "Loading filters..." : "Filters"}
//         {!loading && summary && <span className="ms-2 small text-muted">{summary}</span>}
//       </button>

//       {open && !loading && (
//         <div
//           className="shadow rounded p-3 mt-2 bg-white"
//           style={{ position: "absolute", zIndex: 1000, minWidth: 340, maxHeight: 420, overflow: "auto" }}
//         >
//           {filterNames.map((name) => {
//             const opts = optionsByFilter[name] || [];
//             const map = selectedMap[name] || {};
//             const allChecked = opts.length && opts.every((v) => map[v]);

//             return (
//               <section className="mb-3" key={name}>
//                 <div className="d-flex align-items-center justify-content-between mb-2">
//                   <div className="fw-bold">{titleCase(name)}</div>
//                   <div className="btn-group btn-group-sm">
//                     <button
//                       type="button"
//                       className={`btn btn-outline-secondary ${allChecked ? "active" : ""}`}
//                       onClick={() => setAllFor(name, true)}
//                     >
//                       Select all
//                     </button>
//                     <button
//                       type="button"
//                       className="btn btn-outline-secondary"
//                       onClick={() => setAllFor(name, false)}
//                     >
//                       Clear
//                     </button>
//                   </div>
//                 </div>

//                 {opts.map((opt) => (
//                   <div className="form-check" key={opt}>
//                     <input
//                       id={`${name}-${opt}`}
//                       className="form-check-input"
//                       type="checkbox"
//                       checked={!!map[opt]}
//                       onChange={() => toggle(name, opt)}
//                     />
//                     <label className="form-check-label" htmlFor={`${name}-${opt}`}>
//                       {opt}
//                     </label>
//                   </div>
//                 ))}
//               </section>
//             );
//           })}

//           <div className="d-flex gap-2">
//             <button className="btn btn-sm btn-outline-secondary" onClick={clearAll}>
//               Clear all
//             </button>
//             <button className="btn btn-sm btn-outline-secondary" onClick={resetAll}>
//               Reset to “All”
//             </button>
//             <button className="btn btn-sm btn-primary ms-auto" onClick={() => setOpen(false)}>
//               Apply
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ----- Helpers -----
// function titleCase(s = "") {
//   return s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
// }

// /** Optional: turn selections into query params for your API
//  *  - Omits a filter if *all* its options are selected (treat as “All”)
//  *  - Includes a filter if a subset is selected (e.g., cost=paid,free)
//  */
// export function filtersToQueryString(selectedValues, optionsByFilter) {
//   const params = new URLSearchParams();
//   for (const [name, selected] of Object.entries(selectedValues)) {
//     const all = (optionsByFilter[name] || []).length;
//     if (!all) continue;
//     if (selected.length === 0) continue; // nothing selected → omit or send sentinel if your API needs it
//     if (selected.length === all) continue; // “All” → omit
//     params.set(name, selected.join(","));
//   }
//   return params.toString();
// }