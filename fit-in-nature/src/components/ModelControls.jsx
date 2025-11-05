// TODO check code
import React, { useEffect, useRef, useState } from 'react';

const SORTS = {
  'activities-events': [
    ['date', 'Date'],
    ['name', 'Name'],
    ['type', 'Type'],
    ['state', 'State'],
    ['proximity', 'Proximity'],
  ],
  'green-spaces': [
    ['name', 'Name'],
    ['designation', 'Designation'],
    ['state', 'States'],
    ['proximity', 'Proximity'],
  ],
  'visitor-centers': [
    ['name', 'Name'],
    ['state', 'State'],
    ['proximity', 'Proximity'],
  ],
};

export default function ModelControls({ m, model, totalLabel }) {
  const storageKey = `fin.filtersOpen.${model}`;
  const [filtersOpen, setFiltersOpen] = React.useState(() => {
    try {
      return localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  React.useEffect(() => {
    try {
      localStorage.setItem(storageKey, filtersOpen ? '1' : '0');
    } catch {
      // Ignore
    }
  }, [filtersOpen, storageKey]);

  const sortOptions = SORTS[model] || [];
  const small = { lineHeight: 1.1, margin: '2px 0', fontSize: '0.85rem' };

  // --- dropdown open/close state + a11y (unchanged from your last version) ---
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  // const toggleMenu = () => setOpen((v) => !v); // TODO delete
  const closeMenu = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e) => {
      const inMenu = menuRef.current?.contains(e.target);
      const inBtn = btnRef.current?.contains(e.target);
      if (!inMenu && !inBtn) closeMenu();
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [open]);
  // const onMenuKeyDown = (e) => {
  //   if (e.key === 'Escape') {
  //     e.stopPropagation();
  //     closeMenu();
  //     requestAnimationFrame(() => btnRef.current?.focus());
  //   }
  // };
  // const onButtonKeyDown = (e) => {
  //   if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
  //     e.preventDefault();
  //     setOpen(true);
  //     requestAnimationFrame(() => {
  //       const firstFocusable = menuRef.current?.querySelector(
  //         'input,button,select,textarea,[tabindex]:not([tabindex="-1"])'
  //       );
  //       firstFocusable?.focus();
  //     });
  //   }
  // };  // TODO delete

  const allChosen = (sel, all) => sel.size < 1 || all.every((s) => sel.has(s));
  const summaryLines = [
    model !== 'visitor-centers' &&
      m.cost !== 'all' &&
      `Cost: ${m.cost[0].toUpperCase() + m.cost.slice(1)}`,
    model === 'visitor-centers' &&
      m.contacts !== 'all' &&
      `Available Contacts: ${m.contacts[0].toUpperCase() + m.contacts.slice(1)}`,
    model !== 'activities-events' &&
      m.open_today !== 'either' &&
      `Open Today: ${m.open_today[0].toUpperCase() + m.open_today.slice(1)}`,
    !allChosen(m.statesSel, m.allStates) && `States: ${Array.from(m.statesSel).join(', ')}`,
    model === 'activities-events' &&
      !allChosen(m.typesSel, m.allTypes) &&
      `Types: ${Array.from(m.typesSel).join(', ')}`,
    model === 'visitor-centers' &&
      !allChosen(m.amenSel, m.allAmenities) &&
      `Amenities: ${Array.from(m.amenSel).join(', ')}`,
    model === 'green-spaces' &&
      !allChosen(m.designationsSel, m.allDesignations) &&
      `Designations: ${Array.from(m.designationsSel).join(', ')}`,
  ].filter(Boolean);

  // --- Debounced search draft ---
  const [searchDraft, setSearchDraft] = React.useState(m.searchTerm);

  // Debounce: only write to the real model state after 500ms idle
  useEffect(() => {
    const id = setTimeout(() => {
      if (searchDraft.trim() !== m.searchTerm) {
        m.setSearchTerm(searchDraft.trim());
        // optional: jump to page 1 when search changes
        if (typeof m.setPage === 'function') m.setPage(1);
      }
    }, 500);
    return () => clearTimeout(id);
  }, [searchDraft, m]);

  return (
    <>
      {/* Row 1 */}
      <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
        <p className="mb-3 mb-md-0">
          <strong>{totalLabel}</strong> {m.totalItems}
        </p>

        <div className="d-flex flex-wrap align-items-center">
          <label className="me-2">
            <strong>Sort by:</strong>
            <select
              id="sort"
              value={m.sort}
              onChange={(e) => m.setSort(e.target.value)}
              className="form-select d-inline-block w-auto"
            >
              {sortOptions.map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="ms-3 me-2">
            <strong>Order:</strong>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => m.setOrder(m.order === 'desc' ? 'asc' : 'desc')}
            >
              {m.order === 'desc' ? 'Z-A' : 'A-Z'}
            </button>
          </label>
        </div>
      </div>

      {/* Row 2 */}
      <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
        <div className="d-flex align-items-center">
          <input
            type="text"
            placeholder="Search instances..."
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            className="form-control me-3 w-auto"
          />
        </div>

        <div className="d-flex justify-content-end align-items-center">
          <label htmlFor="zip" className="me-2">
            ZIP Code:
          </label>
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            pattern="\\d{5}"
            placeholder={m.zip}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value.length === 5) {
                m.setZip(e.target.value);
                localStorage.setItem('userZip', e.target.value);
              }
            }}
            className="border rounded px-2 py-1 form-control w-25 me-3"
          />

          {/* Filters dropdown */}
          <div className="dropdown" style={{ position: 'relative' }}>
            <button
              type="button"
              className="btn btn-outline-secondary dropdown-toggle"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
            >
              Filters
            </button>

            {filtersOpen && (
              <ul
                role="menu"
                className="dropdown-menu dropdown-menu-end show"
                style={{
                  display: 'block',
                  position: 'absolute',
                  right: 0,
                  left: 'auto',
                  maxWidth: 420,
                  minWidth: 320,
                  whiteSpace: 'normal',
                  zIndex: 1000,
                }}
                // keep it open no matter what
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  // prevent Enter/Space/Escape from bubbling to any global handler
                  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') e.stopPropagation();
                }}
              >
                {/* COST */}
                {model !== 'visitor-centers' && (
                  <li className="px-3 py-2">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>
                      Cost
                    </div>
                    <div className="d-flex gap-2 flex-wrap" style={{ fontSize: '0.85rem' }}>
                      {['all', 'free', 'paid'].map((opt) => (
                        <label key={opt} className="form-check-label me-2" style={small}>
                          <input
                            type="radio"
                            name="cost"
                            className="form-check-input me-1"
                            checked={m.cost === opt}
                            onChange={() => m.setCost(opt)}
                          />
                          {opt[0].toUpperCase() + opt.slice(1)}
                        </label>
                      ))}
                    </div>
                  </li>
                )}

                {/* OPEN TODAY */}
                {model !== 'activities-events' && (
                  <li className="px-3 py-2">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>
                      Open Today
                    </div>
                    <div className="d-flex gap-2 flex-wrap" style={{ fontSize: '0.85rem' }}>
                      {['either', 'yes', 'no'].map((opt) => (
                        <label key={opt} className="form-check-label me-2" style={small}>
                          <input
                            type="radio"
                            name="open_today"
                            className="form-check-input me-1"
                            checked={m.open_today === opt}
                            onChange={() => m.setToday(opt)}
                          />
                          {opt[0].toUpperCase() + opt.slice(1)}
                        </label>
                      ))}
                    </div>
                  </li>
                )}

                {/* CONTACTS */}
                {model === 'visitor-centers' && (
                  <li className="px-3 py-2">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>
                      Available Contacts
                    </div>
                    <div className="d-flex gap-2 flex-wrap" style={{ fontSize: '0.85rem' }}>
                      {['all', 'phone', 'email'].map((opt) => (
                        <label key={opt} className="form-check-label me-2" style={small}>
                          <input
                            type="radio"
                            name="contacts"
                            className="form-check-input me-1"
                            checked={m.contacts === opt}
                            onChange={() => m.setContacts(opt)}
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
                    <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                      States
                    </div>
                    <div className="btn-group btn-group-sm" role="group" aria-label="states bulk">
                      <button
                        type="button"
                        className="btn btn-light"
                        onClick={m.bulk.selectAllStates}
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        className="btn btn-light"
                        onClick={m.bulk.clearAllStates}
                      >
                        Clear all
                      </button>
                    </div>
                  </div>

                  <input
                    className="form-control form-control-sm mb-2"
                    placeholder="Search by abbr or full name…"
                    value={m.stateQuery}
                    onChange={(e) => m.setStateQuery(e.target.value)}
                    style={{ fontSize: '0.85rem', padding: '0.25rem 0.5rem' }}
                  />

                  <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                    {m.visibleStateOptions.length === 0 && (
                      <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                        {m.statesSel.size === m.allStates.length
                          ? 'All states selected (none listed). Type to search…'
                          : 'No states match. Type to search…'}
                      </div>
                    )}
                    {m.visibleStateOptions.map((abbr) => (
                      <div key={abbr} className="form-check" style={small}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`st-${abbr}`}
                          checked={m.statesSel.has(abbr)}
                          onChange={() =>
                            m.setStatesSel((prev) => {
                              const next = new Set(prev);
                              next.has(abbr) ? next.delete(abbr) : next.add(abbr);
                              return next;
                            })
                          }
                        />
                        <label className="form-check-label" htmlFor={`st-${abbr}`}>
                          {abbr}
                        </label>
                      </div>
                    ))}
                  </div>
                </li>

                {/* AMENITIES */}
                {model === 'visitor-centers' && (
                  <li className="px-3 py-2">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                        Amenities
                      </div>
                      <div className="btn-group btn-group-sm" role="group" aria-label="amen bulk">
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={m.bulk.selectAllAmenities}
                        >
                          Select all
                        </button>
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={m.bulk.clearAllAmenities}
                        >
                          Clear all
                        </button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                      {m.allAmenities.map((a) => (
                        <div key={a} className="form-check" style={small}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`am-${a}`}
                            checked={m.amenSel.has(a)}
                            onChange={() =>
                              m.setAmenSel((prev) => {
                                const next = new Set(prev);
                                next.has(a) ? next.delete(a) : next.add(a);
                                return next;
                              })
                            }
                          />
                          <label className="form-check-label" htmlFor={`am-${a}`}>
                            {a}
                          </label>
                        </div>
                      ))}
                    </div>
                  </li>
                )}

                {/* TYPES */}
                {model === 'activities-events' && (
                  <li className="px-3 py-2">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                        Types
                      </div>
                      <div className="btn-group btn-group-sm" role="group" aria-label="type bulk">
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={m.bulk.selectAllTypes}
                        >
                          Select all
                        </button>
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={m.bulk.clearAllTypes}
                        >
                          Clear all
                        </button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                      {m.allTypes.map((t) => {
                        const label = t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
                        return (
                          <div key={t} className="form-check" style={small}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`ty-${t}`}
                              checked={m.typesSel.has(t)}
                              onChange={() =>
                                m.setTypesSel((prev) => {
                                  const n = new Set(prev);
                                  n.has(t) ? n.delete(t) : n.add(t);
                                  return n;
                                })
                              }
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

                {/* DESIGNATIONS */}
                {model === 'green-spaces' && (
                  <li className="px-3 py-2">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                        Designations
                      </div>
                      <div className="btn-group btn-group-sm" role="group" aria-label="desig bulk">
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={m.bulk.selectAllDesignations}
                        >
                          Select all
                        </button>
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={m.bulk.clearAllDesignations}
                        >
                          Clear all
                        </button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                      {m.allDesignations.map((t) => {
                        const label = t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
                        return (
                          <div key={t} className="form-check" style={small}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`dg-${t}`}
                              checked={m.designationsSel.has(t)}
                              onChange={() =>
                                m.setDesignationsSel((prev) => {
                                  const n = new Set(prev);
                                  n.has(t) ? n.delete(t) : n.add(t);
                                  return n;
                                })
                              }
                            />
                            <label className="form-check-label" htmlFor={`dg-${t}`}>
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
        </div>
      </div>

      {/* Summary + Reset */}
      {(summaryLines.length > 0 ||
        m.order !== 'asc' ||
        (model === 'activities-events' ? m.sort !== 'date' : m.sort !== 'name') ||
        m.searchTerm !== '') && (
        <div
          className="mb-2"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            columnGap: '.75rem',
            alignItems: 'start',
          }}
        >
          <p className="fin-summary-fixed fin-summary-xs mb-0">{summaryLines.join('\n')}</p>
          <button type="button" className="btn btn-sm btn-link p-0" onClick={m.resetAll}>
            Reset filters
          </button>
        </div>
      )}
    </>
  );
}
