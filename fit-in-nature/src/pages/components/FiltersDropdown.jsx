// TODO check code
// src/components/FiltersDropdown.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";

/* ---------- utils ---------- */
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

export default function FiltersDropdown({
  model,               // "green-spaces" | "visitor-centers" | "activities-events"
  initialCost = "all", // ignored for VC
  initialToday = "either", 
  initialContacts = "all", 
  onChange,            // function ({ cost, extra })
  modelOptions = {},   // { states?: string[], amenities?: string[], types?: string[], designations?: string }
}) {
  const lsKey = `fin.filters.${model}`;

  // master lists (normalized + STABLE signatures)
  const allStates = useMemo(() => normalizeArray(modelOptions.states || []), [modelOptions.states]);
  const allAmenities = useMemo(() => normalizeArray(modelOptions.amenities || []), [modelOptions.amenities]);
  const allTypes = useMemo(() => normalizeArray(modelOptions.types || []), [modelOptions.types]);
  const allDesignations = useMemo(() => normalizeArray(modelOptions.designations || []), [modelOptions.designations]);

  const sigStates = useMemo(() => signature(allStates), [allStates]);
  const sigAmens  = useMemo(() => signature(allAmenities), [allAmenities]);
  const sigTypes  = useMemo(() => signature(allTypes), [allTypes]);
  const sigDesignations  = useMemo(() => signature(allDesignations), [allDesignations]);

  // load persisted selections if present
  const persisted = useMemo(() => loadLS(lsKey, null), [lsKey]);

  // selections (amenities/types default to ALL; states default ALL too)
  const [cost, setCost] = useState(persisted?.cost ?? initialCost);
  const [open_today, setToday] = useState(persisted?.open_today ?? initialToday);
  const [contacts, setContacts] = useState(persisted?.contacts ?? initialContacts);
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

  // IMPORTANT: only reset selections when the actual *contents* of option lists change.
  const prevSigsRef = useRef({ states: sigStates, amens: sigAmens, types: sigTypes, designations: sigDesignations });
  useEffect(() => {
    if (prevSigsRef.current.states !== sigStates) {
      // rebase existing selection to intersection of the new list (don’t nuke user choices)
      const allowed = new Set(allStates);
      setStatesSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allStates); // fallback to ALL if intersection empty
      });
      prevSigsRef.current.states = sigStates;
    }
  }, [sigStates, allStates]);

  useEffect(() => {
    if (prevSigsRef.current.amens !== sigAmens) {
      const allowed = new Set(allAmenities);
      setAmenSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allAmenities);
      });
      prevSigsRef.current.amens = sigAmens;
    }
  }, [sigAmens, allAmenities]);

  useEffect(() => {
    if (prevSigsRef.current.types !== sigTypes) {
      const allowed = new Set(allTypes);
      setTypesSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allTypes);
      });
      prevSigsRef.current.types = sigTypes;
    }
  }, [sigTypes, allTypes]);

  useEffect(() => {
    if (prevSigsRef.current.designations !== sigDesignations) {
      const allowed = new Set(allDesignations);
      setDesignationsSel(prev => {
        const keep = Array.from(prev).filter(x => allowed.has(x));
        return new Set(keep.length ? keep : allDesignations);
      });
      prevSigsRef.current.designations = sigDesignations;
    }
  }, [sigDesignations, allDesignations]);

  // open/close
  const [open, setOpen] = useState(false);

  // states search
  const [stateQuery, setStateQuery] = useState("");

  function toggleInSet(prevSet, value) {
    const next = new Set(prevSet);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  }

  const allStatesSelected = statesSel.size === allStates.length;

  // Only show selected states; if all selected + query -> search all; if none selected -> search all.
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

  // bulk ops
  const selectAllStates       = () => setStatesSel(new Set(allStates));
  const clearAllStates        = () => setStatesSel(new Set());
  const selectAllAmenities    = () => setAmenSel(new Set(allAmenities));
  const clearAllAmenities     = () => setAmenSel(new Set());
  const selectAllTypes        = () => setTypesSel(new Set(allTypes));
  const clearAllTypes         = () => setTypesSel(new Set());
  const selectAllDesignations = () => setDesignationsSel(new Set(allDesignations));
  const clearAllDesignations  = () => setDesignationsSel(new Set());

  const resetAll = () => {
    setCost("all");
    setContacts("all");
    setToday("either");
    clearAllAmenities(); 
    clearAllDesignations();
    clearAllStates();
    clearAllTypes()
  };

  // Build "extra" only with non-empty, not-all selections (Fix B)
  const extra = useMemo(() => {
    const payload = {};
    if (statesSel.size && statesSel.size < allStates.length)
      payload.states = Array.from(statesSel).sort();
    if (model === "visitor-centers" && amenSel.size && amenSel.size < allAmenities.length)
      payload.amenities = Array.from(amenSel).sort();
    if (model === "activities-events" && typesSel.size && typesSel.size < allTypes.length)
      payload.types = Array.from(typesSel).sort();
    if (model === "green-spaces" && designationsSel.size && designationsSel.size < allDesignations.length)
      payload.designations = Array.from(designationsSel).sort();
    return payload;
  }, [
    statesSel, allStates.length, model, amenSel, allAmenities.length, typesSel, allTypes.length, designationsSel, allDesignations.length
  ]);

  // Persist to localStorage whenever selections change
  useEffect(() => {
    const payload = {
      cost,
      open_today,
      contacts,
      states: Array.from(statesSel).sort(),
      amenities: Array.from(amenSel).sort(),
      types: Array.from(typesSel).sort(),
      designations: Array.from(designationsSel).sort(),
    };
    saveLS(lsKey, payload);
  }, [lsKey, cost, open_today, contacts, statesSel, amenSel, typesSel, designationsSel]);

  // Emit to parent (debounced a bit to avoid double refresh feel)
  const lastSigRef = useRef("");
  useEffect(() => {
    const payload = { cost, open_today, contacts, extra };
    const sig = JSON.stringify(payload);
    if (sig === lastSigRef.current) return;
    const id = setTimeout(() => {
      lastSigRef.current = sig;
      if (typeof onChange === "function") onChange(payload);
    }, 120);
    return () => clearTimeout(id);
  }, [cost, open_today, contacts, extra, onChange]);

  const smallItemStyle = { lineHeight: 1.1, margin: "2px 0", fontSize: "0.85rem" };

  const allChosen = (sel, all) => sel.size < 1 || all.every(s => sel.has(s));
  const lines = [
    (model !== "visitor-centers" && cost !== "all") && `Cost: ${cost.charAt(0).toUpperCase() + cost.substring(1)}`,
    (model === "visitor-centers" && contacts !== "all") && `Available Contacts: ${contacts.charAt(0).toUpperCase() + contacts.substring(1)}`,
    (model !== "activities-events" && open_today !== "either") && `Open Today: ${open_today.charAt(0).toUpperCase() + open_today.substring(1)}`,
    (!allChosen(statesSel, allStates)) && `States: ${Array.from(statesSel).join(", ")}`,
    (!allChosen(typesSel, allTypes)) && `Types: ${Array.from(typesSel).join(", ")}`,
    (!allChosen(amenSel, allAmenities)) && `Amenities: ${Array.from(amenSel).join(", ")}`,
    (!allChosen(designationsSel, allDesignations)) && `Designations: ${Array.from(designationsSel).join(", ")}`,
  ].filter(Boolean);

  return (
    <div>
      <div className="dropdown" style={{ position: "relative" }}>
        <button
          type="button"
          className="btn btn-outline-secondary dropdown-toggle"
          aria-expanded={open ? "true" : "false"}
          onClick={() => setOpen((v) => !v)}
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
                    <label key={opt} className="form-check-label me-2" style={smallItemStyle}>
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
                    <label key={opt} className="form-check-label me-2" style={smallItemStyle}>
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
                <div className="fw-semibold mb-1" style={{ fontSize: "0.9rem" }}>Avaliable Contacts</div>
                <div className="d-flex gap-2 flex-wrap" style={{ fontSize: "0.85rem" }}>
                  {["all", "phone", "email"].map((opt) => (
                    <label key={opt} className="form-check-label me-2" style={smallItemStyle}>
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
                  <button type="button" className="btn btn-light" onClick={selectAllStates}>
                    Select all
                  </button>
                  <button type="button" className="btn btn-light" onClick={clearAllStates}>
                    Clear all
                  </button>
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
                  <div key={abbr} className="form-check" style={smallItemStyle}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`st-${abbr}`}
                      checked={statesSel.has(abbr)}
                      onChange={() => setStatesSel((prev) => toggleInSet(prev, abbr))}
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
                    <button type="button" className="btn btn-light" onClick={selectAllAmenities}>
                      Select all
                    </button>
                    <button type="button" className="btn btn-light" onClick={clearAllAmenities}>
                      Clear all
                    </button>
                  </div>
                </div>
                <div style={{ maxHeight: 220, overflowY: "auto" }}>
                  {allAmenities.map((a) => (
                    <div key={a} className="form-check" style={smallItemStyle}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`am-${a}`}
                        checked={amenSel.has(a)}
                        onChange={() => setAmenSel((prev) => toggleInSet(prev, a))}
                      />
                      <label className="form-check-label" htmlFor={`am-${a}`}>
                        {a}
                      </label>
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
                    <button type="button" className="btn btn-light" onClick={selectAllTypes}>
                      Select all
                    </button>
                    <button type="button" className="btn btn-light" onClick={clearAllTypes}>
                      Clear all
                    </button>
                  </div>
                </div>
                <div style={{ maxHeight: 220, overflowY: "auto" }}>
                  {allTypes.map((t) => {
                    const label = t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
                    return (
                      <div key={t} className="form-check" style={smallItemStyle}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`ty-${t}`}
                          checked={typesSel.has(t)}
                          onChange={() => setTypesSel((prev) => toggleInSet(prev, t))}
                        />
                        <label className="form-check-label" htmlFor={`ty-${t}`}>
                          {label}
                        </label>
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
                  <div className="btn-group btn-group-sm" role="group" aria-label="type bulk">
                    <button type="button" className="btn btn-light" onClick={selectAllDesignations}>
                      Select all
                    </button>
                    <button type="button" className="btn btn-light" onClick={clearAllDesignations}>
                      Clear all
                    </button>
                  </div>
                </div>
                <div style={{ maxHeight: 220, overflowY: "auto" }}>
                  {allDesignations.map((t) => {
                    const label = t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
                    return (
                      <div key={t} className="form-check" style={smallItemStyle}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`ty-${t}`}
                          checked={designationsSel.has(t)}
                          onChange={() => setDesignationsSel((prev) => toggleInSet(prev, t))}
                        />
                        <label className="form-check-label" htmlFor={`ty-${t}`}>
                          {label}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </li>
            )}
          </ul>
        )}
      </div>

      <div>
        {lines.length > 0 && (
          <div>
            {lines.map((t, i) => <p key={i}>{t}</p>)}
          </div>
        )}

        {/* Show this only if the div wouldn't be empty */}
        {lines.length > 0 && (
          <button
            type="button"
            className="btn"
            onClick={() => resetAll()}
          >
            Reset
          </button>
        )}
      </div>

    </div>
  );
}
