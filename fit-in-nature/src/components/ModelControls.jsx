import React, { useEffect, useMemo, useState } from 'react';

const SORTS = {
  'activities-events': [
    ['proximity', 'Proximity'],
    ['date', 'Date'],
    ['name', 'Name'],
    ['type', 'Type'],
    ['state', 'State'],
  ],
  'green-spaces': [
    ['proximity', 'Proximity'],
    ['name', 'Name'],
    ['designation', 'Designation'],
    ['state', 'States'],
  ],
  'visitor-centers': [
    ['proximity', 'Proximity'],
    ['name', 'Name'],
    ['state', 'State'],
  ],
};

const upperFirst = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
const small = { lineHeight: 1.1, margin: '2px 0', fontSize: '0.85rem' };

function RadioSelection({ title, name, value, options, onChange }) {
  return (
    <li className="px-3 py-2">
      <div className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>
        {title}
      </div>
      <div className="d-flex gap-2 flex-wrap" style={{ fontSize: '0.85rem' }}>
        {options.map((opt) => (
          <label key={opt} className="form-check-label me-2" style={small}>
            <input
              type="radio"
              name={name}
              className="form-check-input me-1"
              checked={value === opt}
              onChange={() => onChange(opt)}
            />
            {upperFirst(opt)}
          </label>
        ))}
      </div>
    </li>
  );
}

function CheckboxSection({
  title,
  items = [],
  selectedSet = new Set(),
  onToggle,
  allOptions = true,
  onSelectAll,
  onClearAll,
  searchable = false,
  searchValue,
  onSearchChange,
  emptyHintAllSelected = 'All selected. Type to search…',
  emptyHintNoMatch = 'No match. Type to search…',
  idPrefix,
  itemLabel = (x) => (x ? upperFirst(x) : x),
}) {
  return (
    <li className="px-3 py-2">
      <div className="d-flex align-items-center justify-content-between mb-1">
        <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
          {title}
        </div>
        {allOptions && (
          <div className="btn-group btn-group-sm" role="group">
            <button type="button" className="btn btn-light" onClick={onSelectAll}>
              Select all
            </button>
            <button type="button" className="btn btn-light" onClick={onClearAll}>
              Clear all
            </button>
          </div>
        )}
      </div>

      {searchable && (
        <input
          className="form-control form-control-sm mb-2"
          placeholder="Search…"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ fontSize: '0.85rem', padding: '0.25rem 0.5rem' }}
        />
      )}

      <div style={{ maxHeight: 220, overflowY: 'auto' }}>
        {searchable && items.length === 0 && (
          <div className="text-muted" style={{ fontSize: '0.85rem' }}>
            {selectedSet.size === 0 ? emptyHintAllSelected : emptyHintNoMatch}
          </div>
        )}
        {items.map((v) => (
          <div key={v} className="form-check" style={small}>
            <input
              className="form-check-input"
              type="checkbox"
              id={`${idPrefix}-${v}`}
              checked={selectedSet.has(v)}
              onChange={() => onToggle(v)}
            />
            <label className="form-check-label" htmlFor={`${idPrefix}-${v}`}>
              {itemLabel(v)}
            </label>
          </div>
        ))}
      </div>
    </li>
  );
}

export default function ModelControls({ m, model, totalLabel }) {
  const localStorageKey = `fin.filtersOpen.${model}`;
  const [filtersOpen, setFiltersOpen] = useState(() => {
    try {
      return localStorage.getItem(localStorageKey) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    localStorage.setItem(localStorageKey, filtersOpen ? '1' : '0');
  }, [filtersOpen, localStorageKey]);

  const sortOptions = SORTS[model] || [];

  const [searchDraft, setSearchDraft] = useState(m.searchTerm);
  useEffect(() => {
    const id = setTimeout(() => {
      const next = searchDraft.trim();
      if (next !== m.searchTerm) {
        m.setSearchTerm(next);
        if (typeof m.setPage === 'function') m.setPage(1);
      }
    }, 500);
    return () => clearTimeout(id);
  }, [searchDraft, m.searchTerm, m.setSearchTerm, m.setPage]);

  const allSelected = (sel, all) => {
    const selected = sel instanceof Set ? sel : new Set();
    return selected.size < 1 || all.every((s) => selected.has(s));
  };
  const filterSummary = useMemo(() => {
    const lines = [];
    if (model !== 'visitor-centers' && m.cost !== 'all') {
      lines.push(`Cost: ${upperFirst(m.cost)}`);
    }
    if (model !== 'activities-events' && m.openToday !== 'either') {
      lines.push(`Open Today: ${upperFirst(m.openToday)}`);
    }
    if (!allSelected(m.selectedStates, m.allStates)) {
      lines.push(`States: ${Array.from(m.selectedStates).join(', ')}`);
    }
    if (model === 'activities-events' && !allSelected(m.selectedTypes, m.allTypes)) {
      lines.push(`Types: ${Array.from(m.selectedTypes).join(', ')}`);
    }
    if (model === 'visitor-centers' && !allSelected(m.selectedContacts, m.allContacts)) {
      lines.push(`Contacts: ${Array.from(m.selectedContacts).join(', ')}`);
    }
    if (model === 'visitor-centers' && !allSelected(m.selectedAmenities, m.allAmenities)) {
      lines.push(`Amenities: ${Array.from(m.selectedAmenities).join(', ')}`);
    }
    if (model === 'green-spaces' && !allSelected(m.selectedDesignations, m.allDesignations)) {
      lines.push(`Designations: ${Array.from(m.selectedDesignations).join(', ')}`);
    }
    return lines;
  }, [
    model,
    m.cost,
    m.openToday,
    m.selectedStates,
    m.allStates,
    m.selectedTypes,
    m.allTypes,
    m.selectedContacts,
    m.allContacts,
    m.selectedAmenities,
    m.allAmenities,
    m.selectedDesignations,
    m.allDesignations,
  ]);

  const sections = (() => {
    const out = [];

    // Cost
    if (model !== 'visitor-centers') {
      out.push({
        type: 'radio',
        props: {
          title: 'Cost',
          name: 'cost',
          value: m.cost,
          options: ['all', 'free', 'paid'],
          onChange: m.setCost,
        },
      });
    }

    // Open Today
    if (model !== 'activities-events') {
      out.push({
        type: 'radio',
        props: {
          title: 'Open Today',
          name: 'openToday',
          value: m.openToday,
          options: ['either', 'yes', 'no'],
          onChange: m.setOpenToday,
        },
      });
    }

    // Contact
    if (model === 'visitor-centers') {
      out.push({
        type: 'checkbox',
        props: {
          title: 'Contact',
          items: m.allContacts,
          selectedSet: m.selectedContacts,
          onToggle: (a) =>
            m.setSelectedContacts((prev) => {
              const next = new Set(prev);
              next.has(a) ? next.delete(a) : next.add(a);
              return next;
            }),
          allOptions: false,
          idPrefix: 'am',
        },
      });
    }

    // States
    out.push({
      type: 'checkbox',
      props: {
        title: 'States',
        items: m.visibleStateOptions,
        selectedSet: m.selectedStates,
        onToggle: (abbr) =>
          m.setSelectedStates((prev) => {
            const next = new Set(prev);
            next.has(abbr) ? next.delete(abbr) : next.add(abbr);
            return next;
          }),
        onSelectAll: () => m.selectAll?.selectAllStates?.(),
        onClearAll: () => m.clearAll?.clearAllStates?.(),
        searchable: true,
        searchValue: m.stateQuery,
        onSearchChange: m.setStateQuery,
        emptyHintAllSelected: 'All states selected. Type to search…',
        emptyHintNoMatch: 'No states match. Type to search…',
        idPrefix: 'st',
        itemLabel: (abbr) => abbr,
      },
    });

    // Amenities
    if (model === 'visitor-centers') {
      out.push({
        type: 'checkbox',
        props: {
          title: 'Amenities',
          items: m.allAmenities,
          selectedSet: m.selectedAmenities,
          onToggle: (a) =>
            m.setSelectedAmenities((prev) => {
              const next = new Set(prev);
              next.has(a) ? next.delete(a) : next.add(a);
              return next;
            }),
          onSelectAll: () => m.selectAll?.selectAllAmenities?.(),
          onClearAll: () => m.clearAll?.clearAllAmenities?.(),
          idPrefix: 'am',
        },
      });
    }

    // Types
    if (model === 'activities-events') {
      out.push({
        type: 'checkbox',
        props: {
          title: 'Types',
          items: m.allTypes,
          selectedSet: m.selectedTypes,
          onToggle: (t) =>
            m.setSelectedTypes((prev) => {
              const next = new Set(prev);
              next.has(t) ? next.delete(t) : next.add(t);
              return next;
            }),
          onSelectAll: () => m.selectAll?.selectAllTypes?.(),
          onClearAll: () => m.clearAll?.clearAllTypes?.(),
          idPrefix: 'ty',
          itemLabel: upperFirst,
        },
      });
    }

    // Designations
    if (model === 'green-spaces') {
      out.push({
        type: 'checkbox',
        props: {
          title: 'Designations',
          items: m.allDesignations,
          selectedSet: m.selectedDesignations,
          onToggle: (d) =>
            m.setSelectedDesignations((prev) => {
              const next = new Set(prev);
              next.has(d) ? next.delete(d) : next.add(d);
              return next;
            }),
          onSelectAll: () => m.selectAll?.selectAllDesignations?.(),
          onClearAll: () => m.clearAll?.clearAllDesignations?.(),
          idPrefix: 'dg',
          itemLabel: upperFirst,
        },
      });
    }

    return out;
  })();

  return (
    <>
      {/* Row 1: total */}
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <p className="mb-2">
          <strong>{totalLabel}</strong> {m.totalItems}
        </p>
      </div>

      {/* Row 2: search + sorts */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 gap-3">
        {/* Search */}
        <div className="position-relative d-flex flex-grow-1">
          <input
            type="text"
            placeholder="Search instances..."
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            className="form-control pe-5"
            style={{ minWidth: '150px', flexGrow: 1 }}
          />
          <button
            type="submit"
            className="btn position-absolute end-0 top-50 translate-middle-y bg-transparent border-0 pe-3"
            aria-label="Search"
          >
            <i className="fas fa-search text-secondary" />
          </button>
        </div>

        {/* Sort and Order */}
        <div className="d-flex align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <label htmlFor="sort" className="me-2 mb-0">
              <strong>Sort by:</strong>
            </label>
            <select
              id="sort"
              value={m.sort}
              onChange={(e) => m.setSort(e.target.value)}
              className="form-select w-auto"
            >
              {sortOptions.map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="d-flex align-items-center">
            <strong className="me-2 mb-0">Order:</strong>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => m.setOrder(m.order === 'desc' ? 'asc' : 'desc')}
            >
              {m.order === 'desc' ? 'Z–A' : 'A–Z'}
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: filters + reset */}
      <div className="d-flex flex-wrap justify-content-start align-items-center gap-3 mb-3">
        {/* Filters dropdown */}
        <div className="dropdown">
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
              className="dropdown-menu dropdown-menu-end show shadow-sm p-2"
              style={{
                display: 'block',
                position: 'absolute',
                right: 'auto',
                left: 0,
                maxWidth: 420,
                minWidth: 320,
                whiteSpace: 'normal',
                zIndex: 1000,
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (['Enter', ' ', 'Escape'].includes(e.key)) e.stopPropagation();
              }}
            >
              {sections.map((s, i) =>
                s.type === 'radio' ? (
                  <RadioSelection key={`rg-${i}`} {...s.props} />
                ) : (
                  <CheckboxSection key={`cb-${i}`} {...s.props} />
                )
              )}
            </ul>
          )}
        </div>

        {/* ZIP */}
        <div className="d-flex align-items-center">
          <label htmlFor="zip" className="me-2 mb-0">
            ZIP Code:
          </label>
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            placeholder={m.zip}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value.length === 5) {
                m.setZip(e.target.value);
                localStorage.setItem('userZip', e.target.value);
              }
            }}
            className="form-control"
            style={{
              width: '8ch',
            }}
          />
        </div>

        {/* Reset filters */}
        <button type="button" className="btn btn-outline-danger" onClick={m.resetAll}>
          Reset Filters
        </button>
      </div>

      {/* Row 4: filter summary */}
      {(filterSummary.length > 0 ||
        m.order !== 'asc' ||
        m.sort !== 'proximity' ||
        m.searchTerm !== '') && (
        <div className="border-top pt-3">
          <p className="fw-bold mb-2">Filter Summary:</p>
          <div
            className="bg-light p-2 rounded"
            style={{
              whiteSpace: 'pre-line',
              fontFamily: 'monospace',
            }}
          >
            {filterSummary.join('\n')}
          </div>
        </div>
      )}
    </>
  );
}
