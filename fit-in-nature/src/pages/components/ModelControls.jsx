// TODO check code
import React, { useEffect, useMemo, useRef, useState } from "react";

/* ---------- helpers ---------- */
function normalizeArray(arr) {
  if (!Array.isArray(arr)) return [];
  return Array.from(new Set(arr.map(String))).filter(Boolean).sort();
}
function signature(arr) {
  return JSON.stringify(normalizeArray(arr));
}
function loadLS(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v ?? fallback; }
  catch { return fallback; }
}
function saveLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

const SORTS = {
  "activities-events": [
    ["date", "Date"],
    ["name", "Name"],
    ["type", "Type"],
    ["state", "State"],
    ["proximity", "Proximity"],
  ],
  "green-spaces": [
    ["name", "Name"],
    ["designation", "Designation"],
    ["state", "States"],
    ["proximity", "Proximity"],
  ],
  "visitor-centers": [
    ["name", "Name"],
    ["state", "State"],
    ["proximity", "Proximity"],
  ],
};

const STATE_NAME_BY_ABBR = {
  AL:"Alabama", AK:"Alaska", AZ:"Arizona", AR:"Arkansas", CA:"California", CO:"Colorado",
  CT:"Connecticut", DE:"Delaware", FL:"Florida", GA:"Georgia", HI:"Hawaii", ID:"Idaho",
  IL:"Illinois", IN:"Indiana", IA:"Iowa", KS:"Kansas", KY:"Kentucky", LA:"Louisiana",
  ME:"Maine", MD:"Maryland", MA:"Massachusetts", MI:"Michigan", MN:"Minnesota", MS:"Mississippi",
  MO:"Missouri", MT:"Montana", NE:"Nebraska", NV:"Nevada", NH:"New Hampshire", NJ:"New Jersey",
  NM:"New Mexico", NY:"New York", NC:"North Carolina", ND:"North Dakota", OH:"Ohio",
  OK:"Oklahoma", OR:"Oregon", PA:"Pennsylvania", RI:"Rhode Island", SC:"South Carolina",
  SD:"South Dakota", TN:"Tennessee", TX:"Texas", UT:"Utah", VT:"Vermont", VA:"Virginia",
  WA:"Washington", WV:"West Virginia", WI:"Wisconsin", WY:"Wyoming", DC:"District of Columbia",
  PR:"Puerto Rico"
};

/**
 * All-in-one controls: totals, sort/order, search, ZIP, filters (with persistence).
 *
 * Parent should pass the useLoader setters so this component can push changes:
 * - setFd, setCostFilter, setTodayFilter, setContactsFilter
 */
export default function ModelControls({
  model,                 // "activities-events" | "green-spaces" | "visitor-centers"
  totalLabel,            // e.g., "Total visitor centers:"
  totalItems,

  // sort/order (from useLoader)
  sort, setSort,
  order, setOrder,

  // search + zip (from page)
  searchTerm, setSearchTerm,
  zip, setZip,

  // bridge to useLoader so this component can push filter state
  setFd,
  setCostFilter,         // unused for VC, still harmless
  setTodayFilter,        // unused for AE, still harmless
  setContactsFilter,     // only for VC

  // options & initial values
  modelOptions = {},     // { states?: string[], amenities?: string[], types?: string[], designations?: string[] }
  initialCost = "all",
  initialToday = "either",
  initialContacts = "all",
}) {
  const lsKey = `fin.filters.${model}`;

  /* ---------- master option lists ---------- */
  const allStates = useMemo(() => normalizeArray(modelOptions.states || []), [modelOptions.states]);
  const allAmenities = useMemo(() => normalizeArray(modelOptions.amenities || []), [modelOptions.amenities]);
  const allTypes = useMemo(() => normalizeArray(modelOptions.types || []), [modelOptions.types]);
  const allDesignations = useMemo(() => normalizeArray(modelOptions.designations || []), [modelOptions.designations]);

  const sigStates = useMemo(() => signature(allStates), [allStates]);
  const sigAmens  = useMemo(() => signature(allAmenities), [allAmenities]);
  const sigTypes  = useMemo(() => signature(allTypes), [allTypes]);
  const sigDesigs = useMemo(() => signature(allDesignations), [allDesignations]);

  /* ---------- persisted selections ---------- */
  const persisted = useMemo(() => loadLS(lsKey, null), [lsKey]);

  const [cost, setCost]               = useState(persisted?.cost ?? initialCost);
  const [open_today, setToday]        = useState(persisted?.open_today ?? initialToday);
  const [contacts, setContacts]       = useState(persisted?.contacts ?? initialContacts);

  const [statesSel, setStatesSel] = useState(() =>
    new Set(persisted?.states?.length ? normalizeArray(persisted.states) : allStates)
  );
  const [amenSel, setAmenSel] = useState(() =>
    new Set(persisted?.amenities?.length ? normalizeArray(persisted.amenities) : allAmenities)
  );
  const [typesSel, setTypesSel] = useState(() =>
    new Set(persisted?.types?.length ? normalizeArray(persisted.types) : allTypes)
  );
  const [designationsSel, setDesignationsSel] = useState(() =>
    new Set(persisted?.designations?.length ? normalizeArray(persisted.designations) : allDesignations)
  );

  // Reconcile when the option lists themselves change
  const prevSigsRef = useRef({ s: sigStates, a: sigAmens, t: sigTypes, d: sigDesigs });
  useEffect(() => {
    if (prevSigsRef.current.s !== sigStates) {
      const allowed = new Set(allStates);
      setStatesSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allStates);
      });
      prevSigsRef.current.s = sigStates;
    }
  }, [sigStates, allStates]);

  useEffect(() => {
    if (prevSigsRef.current.a !== sigAmens) {
      const allowed = new Set(allAmenities);
      setAmenSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allAmenities);
      });
      prevSigsRef.current.a = sigAmens;
    }
  }, [sigAmens, allAmenities]);

  useEffect(() => {
    if (prevSigsRef.current.t !== sigTypes) {
      const allowed = new Set(allTypes);
      setTypesSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allTypes);
      });
      prevSigsRef.current.t = sigTypes;
    }
  }, [sigTypes, allTypes]);

  useEffect(() => {
    if (prevSigsRef.current.d !== sigDesigs) {
      const allowed = new Set(allDesignations);
      setDesignationsSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allDesignations);
      });
      prevSigsRef.current.d = sigDesigs;
    }
  }, [sigDesigs, allDesignations]);

  /* ---------- open/close + state search ---------- */
  const [open, setOpen] = useState(false);
  const [stateQuery, setStateQuery] = useState("");

  const toggleInSet = (prevSet, value) => {
    const next = new Set(prevSet);
    next.has(value) ? next.delete(value) : next.add(value);
    return next;
  };

  const allStatesSelected = statesSel.size === allStates.length;

  const visibleStateOptions = useMemo(() => {
    const q = stateQuery.trim().toLowerCase();
    const noneSelected = statesSel.size === 0;
    const pool =
      (allStatesSelected && !q) ? [] :
      (allStatesSelected && q)  ? allStates :
      (noneSelected)            ? allStates :
                                  Array.from(statesSel);

    return pool
      .filter((abbr) => {
        if (!q) return true;
        const full = (STATE_NAME_BY_ABBR[abbr] || "").toLowerCase();
        return abbr.toLowerCase().includes(q) || full.includes(q);
      })
      .sort();
  }, [allStatesSelected, allStates, statesSel, stateQuery]);

  const selectAllStates       = () => setStatesSel(new Set(allStates));
  const clearAllStates        = () => setStatesSel(new Set());
  const selectAllAmenities    = () => setAmenSel(new Set(allAmenities));
  const clearAllAmenities     = () => setAmenSel(new Set());
  const selectAllTypes        = () => setTypesSel(new Set(allTypes));
  const clearAllTypes         = () => setTypesSel(new Set());
  const selectAllDesignations = () => setDesignationsSel(new Set(allDesignations));
  const clearAllDesignations  = () => setDesignationsSel(new Set());

  const buildExtra = () => {
    const extra = {};
    if (statesSel.size && statesSel.size < allStates.length)
      extra.states = Array.from(statesSel).sort();
    if (model === "visitor-centers" && amenSel.size && amenSel.size < allAmenities.length)
      extra.amenities = Array.from(amenSel).sort();
    if (model === "activities-events" && typesSel.size && typesSel.size < allTypes.length)
      extra.types = Array.from(typesSel).sort();
    if (model === "green-spaces" && designationsSel.size && designationsSel.size < allDesignations.length)
      extra.designations = Array.from(designationsSel).sort();
    return extra;
  };

  /* ---------- persist & emit upward ---------- */
  // Persist on any selection change
  useEffect(() => {
    saveLS(lsKey, {
      cost, open_today, contacts,
      states: Array.from(statesSel).sort(),
      amenities: Array.from(amenSel).sort(),
      types: Array.from(typesSel).sort(),
      designations: Array.from(designationsSel).sort(),
    });
  }, [lsKey, cost, open_today, contacts, statesSel, amenSel, typesSel, designationsSel]);

  // Emit to useLoader via setters
  const lastSigRef = useRef("");
  useEffect(() => {
    const payload = {
      cost,
      open_today,
      contacts,
      extra: buildExtra(),
    };
    const sig = JSON.stringify(payload);
    if (sig === lastSigRef.current) return;
    lastSigRef.current = sig;

    // Push to parent/useLoader
    setFd?.(payload);
    setCostFilter?.(cost);
    setTodayFilter?.(open_today);
    setContactsFilter?.(contacts);
  }, [cost, open_today, contacts, statesSel, amenSel, typesSel, designationsSel,
      setFd, setCostFilter, setTodayFilter, setContactsFilter]);

  /* ---------- UI ---------- */
  const sortOptions = SORTS[model] || [];
  const small = { lineHeight: 1.1, margin: "2px 0", fontSize: "0.85rem" };
  const allChosen = (sel, all) => sel.size < 1 || all.every(s => sel.has(s));
  const summaryLines = [
    (model !== "visitor-centers" && cost !== "all") && `Cost: ${cost[0].toUpperCase()+cost.slice(1)}`,
    (model === "visitor-centers" && contacts !== "all") && `Available Contacts: ${contacts[0].toUpperCase()+contacts.slice(1)}`,
    (model !== "activities-events" && open_today !== "either") && `Open Today: ${open_today[0].toUpperCase()+open_today.slice(1)}`,
    (!allChosen(statesSel, allStates)) && `States: ${Array.from(statesSel).join(", ")}`,
    (model === "activities-events" && !allChosen(typesSel, allTypes)) && `Types: ${Array.from(typesSel).join(", ")}`,
    (model === "visitor-centers" && !allChosen(amenSel, allAmenities)) && `Amenities: ${Array.from(amenSel).join(", ")}`,
    (model === "green-spaces" && !allChosen(designationsSel, allDesignations)) && `Designations: ${Array.from(designationsSel).join(", ")}`,
  ].filter(Boolean);

  const resetAll = () => {
    setSearchTerm("");
    setSort(model === "activities-events" ? "date" : "name");
    setOrder("asc");
    setCost("all");
    setContacts("all");
    setToday("either");
    clearAllStates();
    clearAllAmenities();
    clearAllTypes();
    clearAllDesignations();
  };

  return (
    <>
      {/* Row 1: totals + sort/order */}
      <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
        <p className="mb-3 mb-md-0">
          <strong>{totalLabel}</strong> {totalItems}
        </p>

        <div className="d-flex flex-wrap align-items-center">
          <label className="me-2"><strong>Sort by:</strong></label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="form-select d-inline-block w-auto"
          >
            {sortOptions.map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>

          <label className="ms-3 me-2"><strong>Order:</strong></label>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setOrder(order === "desc" ? "asc" : "desc")}
            aria-label="Toggle sort order"
            title="Toggle sort order"
          >
            {order === "desc" ? "Z-A" : "A-Z"}
          </button>
        </div>
      </div>

      {/* Row 2: search + zip + filters (inline) */}
      <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
        <div className="d-flex align-items-center">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control me-3 w-auto"
          />
        </div>

        <div className="d-flex justify-content-end align-items-center">
          <label htmlFor="zip" className="me-2">ZIP Code:</label>
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            pattern="\\d{5}"
            placeholder={zip}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.target.value.length === 5) {
                setZip(e.target.value);
                localStorage.setItem("userZip", e.target.value);
              }
            }}
            className="border rounded px-2 py-1 form-control w-25 me-3"
          />

          {/* Inline "Filters" dropdown */}
          <div className="dropdown" style={{ position: "relative" }}>
            <button
              type="button"
              className="btn btn-outline-secondary dropdown-toggle"
              aria-expanded={open ? "true" : "false"}
              onClick={() => setOpen(v => !v)}
            >
              Filters
            </button>

            {open && (
              <ul
                className="dropdown-menu dropdown-menu-end show"
                style={{
                  display: "block",
                  position: "absolute",
                  right: 0, left: "auto",
                  maxWidth: 420, minWidth: 320,
                  whiteSpace: "normal",
                  zIndex: 1000
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* COST (not for visitor-centers) */}
                {model !== "visitor-centers" && (
                  <li className="px-3 py-2">
                    <div className="fw-semibold mb-1" style={{ fontSize: "0.9rem" }}>Cost</div>
                    <div className="d-flex gap-2 flex-wrap" style={{ fontSize: "0.85rem" }}>
                      {["all", "free", "paid"].map((opt) => (
                        <label key={opt} className="form-check-label me-2" style={small}>
                          <input
                            type="radio"
                            name="cost"
                            className="form-check-input me-1"
                            checked={cost === opt}
                            onChange={() => setCost(opt)}
                          />
                          {opt[0].toUpperCase() + opt.slice(1)}
                        </label>
                      ))}
                    </div>
                  </li>
                )}

                {/* OPEN TODAY (not for activities-events) */}
                {model !== "activities-events" && (
                  <li className="px-3 py-2">
                    <div className="fw-semibold mb-1" style={{ fontSize: "0.9rem" }}>Open Today</div>
                    <div className="d-flex gap-2 flex-wrap" style={{ fontSize: "0.85rem" }}>
                      {["either", "yes", "no"].map((opt) => (
                        <label key={opt} className="form-check-label me-2" style={small}>
                          <input
                            type="radio"
                            name="open_today"
                            className="form-check-input me-1"
                            checked={open_today === opt}
                            onChange={() => setToday(opt)}
                          />
                          {opt[0].toUpperCase() + opt.slice(1)}
                        </label>
                      ))}
                    </div>
                  </li>
                )}

                {/* CONTACTS (only for visitor-centers) */}
                {model === "visitor-centers" && (
                  <li className="px-3 py-2">
                    <div className="fw-semibold mb-1" style={{ fontSize: "0.9rem" }}>Available Contacts</div>
                    <div className="d-flex gap-2 flex-wrap" style={{ fontSize: "0.85rem" }}>
                      {["all", "phone", "email"].map((opt) => (
                        <label key={opt} className="form-check-label me-2" style={small}>
                          <input
                            type="radio"
                            name="contacts"
                            className="form-check-input me-1"
                            checked={contacts === opt}
                            onChange={() => setContacts(opt)}
                          />
                          {opt[0].toUpperCase() + opt.slice(1)}
                        </label>
                      ))}
                    </div>
                  </li>
                )}

                {/* STATES */}
                <li className="px-3 py-2">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>States</div>
                    <div className="btn-group btn-group-sm" role="group" aria-label="states bulk">
                      <button type="button" className="btn btn-light" onClick={selectAllStates}>Select all</button>
                      <button type="button" className="btn btn-light" onClick={clearAllStates}>Clear all</button>
                    </div>
                  </div>

                  <input
                    className="form-control form-control-sm mb-2"
                    placeholder="Search by abbr or full name…"
                    value={stateQuery}
                    onChange={(e) => setStateQuery(e.target.value)}
                    style={{ fontSize: "0.85rem", padding: "0.25rem 0.5rem" }}
                  />

                  <div style={{ maxHeight: 220, overflowY: "auto" }}>
                    {visibleStateOptions.length === 0 && (
                      <div className="text-muted" style={{ fontSize: "0.85rem" }}>
                        {statesSel.size === allStates.length
                          ? "All states selected (none listed). Type to search…"
                          : "No states match. Type to search…"}
                      </div>
                    )}
                    {visibleStateOptions.map((abbr) => (
                      <div key={abbr} className="form-check" style={small}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`st-${abbr}`}
                          checked={statesSel.has(abbr)}
                          onChange={() => setStatesSel(prev => toggleInSet(prev, abbr))}
                        />
                        <label className="form-check-label" htmlFor={`st-${abbr}`}>
                          {abbr}
                        </label>
                      </div>
                    ))}
                  </div>
                </li>

                {/* AMENITIES (VC only) */}
                {model === "visitor-centers" && (
                  <li className="px-3 py-2">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>Amenities</div>
                      <div className="btn-group btn-group-sm" role="group" aria-label="amen bulk">
                        <button type="button" className="btn btn-light" onClick={selectAllAmenities}>Select all</button>
                        <button type="button" className="btn btn-light" onClick={clearAllAmenities}>Clear all</button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 220, overflowY: "auto" }}>
                      {allAmenities.map((a) => (
                        <div key={a} className="form-check" style={small}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`am-${a}`}
                            checked={amenSel.has(a)}
                            onChange={() => setAmenSel(prev => toggleInSet(prev, a))}
                          />
                          <label className="form-check-label" htmlFor={`am-${a}`}>{a}</label>
                        </div>
                      ))}
                    </div>
                  </li>
                )}

                {/* TYPES (AE only) */}
                {model === "activities-events" && (
                  <li className="px-3 py-2">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>Types</div>
                      <div className="btn-group btn-group-sm" role="group" aria-label="type bulk">
                        <button type="button" className="btn btn-light" onClick={selectAllTypes}>Select all</button>
                        <button type="button" className="btn btn-light" onClick={clearAllTypes}>Clear all</button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 220, overflowY: "auto" }}>
                      {allTypes.map((t) => {
                        const label = t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
                        return (
                          <div key={t} className="form-check" style={small}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`ty-${t}`}
                              checked={typesSel.has(t)}
                              onChange={() => setTypesSel(prev => toggleInSet(prev, t))}
                            />
                            <label className="form-check-label" htmlFor={`ty-${t}`}>{label}</label>
                          </div>
                        );
                      })}
                    </div>
                  </li>
                )}

                {/* DESIGNATIONS (GS only) */}
                {model === "green-spaces" && (
                  <li className="px-3 py-2">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>Designations</div>
                      <div className="btn-group btn-group-sm" role="group" aria-label="desig bulk">
                        <button type="button" className="btn btn-light" onClick={selectAllDesignations}>Select all</button>
                        <button type="button" className="btn btn-light" onClick={clearAllDesignations}>Clear all</button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 220, overflowY: "auto" }}>
                      {allDesignations.map((t) => {
                        const label = t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
                        return (
                          <div key={t} className="form-check" style={small}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`dg-${t}`}
                              checked={designationsSel.has(t)}
                              onChange={() => setDesignationsSel(prev => toggleInSet(prev, t))}
                            />
                            <label className="form-check-label" htmlFor={`dg-${t}`}>{label}</label>
                          </div>
                        );
                      })}
                    </div>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Compact filter summary + reset */}
      {(summaryLines.length > 0 || order !== "asc" || model === "activities-events" ? sort !== "date" : sort !== "name" || searchTerm !== "") && (
        <div
          className="mb-2"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            columnGap: ".75rem",
            alignItems: "start",
          }}
        >
          <p className="fin-summary-fixed fin-summary-xs mb-0">
            {summaryLines.join("\n")}
          </p>

          <button
            type="button"
            className="btn btn-sm btn-link p-0"
            onClick={resetAll}
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  );
}
