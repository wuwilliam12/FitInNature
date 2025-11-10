// TODO check code
import { useEffect, useMemo, useRef, useState } from 'react';
import { BASE_URL } from '../api/config';
import { US_STATES } from '../constants';

/* ---------- HELPERS ---------- */
const signature = (arr) => JSON.stringify(arr); // TODO check code
const loadLocalStorage = (key) => JSON.parse(localStorage.getItem(key) || 'null') ?? null;
const saveLocalStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// TODO check code
// Stable stringify (sorted keys) for deps
function stableStringify(obj) {
  if (obj == null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return '[' + obj.map(stableStringify).join(',') + ']';
  const keys = Object.keys(obj).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(obj[k])).join(',') + '}';
}

// TODO check code
const clampSelection = (sel, allowed) => {
  const A = new Set(allowed);
  const kept = [...sel].filter((x) => A.has(x));
  return new Set(kept.length ? kept : allowed);
};

export function useModel({ model, options = {} }) {
  const localStorageKey = `fin.filters.${model}`;
  const stored = useMemo(() => loadLocalStorage(localStorageKey), [localStorageKey]);

  const modelFilters = {
    states: useMemo(() => options.states || [], [options.states]),
    amenities: useMemo(() => options.amenities || [], [options.amenities]),
    types: useMemo(() => options.types || [], [options.types]),
    designations: useMemo(() => options.designations || [], [options.designations]),
  };

  const selectionModelFiltersGuards = {
    states: () => true,
    amenities: () => model === 'visitor-centers',
    types: () => model === 'activities-events',
    designations: () => model === 'green-spaces',
  };

  const perPage = 15;
  const initSP = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const initPage = Math.max(1, parseInt(initSP.get('page') || '1', 10) || 1);
  const initZip = localStorage.getItem('userZip') || initSP.get('zip') || '78705';
  const initSort = (initSP.get('sort') || stored?.sort || 'proximity').toLowerCase();
  const initOrder = (initSP.get('order') || stored?.order || 'asc').toLowerCase();
  const initCost =
    model === 'visitor-centers' ? '' : (initSP.get('cost') || stored?.cost || 'all').toLowerCase();
  const initOpenToday =
    model === 'activities-events'
      ? ''
      : (initSP.get('open_today') || stored?.openToday || 'either').toLowerCase();
  const initContacts =
    model !== 'visitor-centers'
      ? ''
      : (initSP.get('contacts') || stored?.contacts || 'all').toLowerCase();

  const [searchTerm, setSearchTerm] = useState('');
  const [zip, setZip] = useState(initZip);
  const [sort, setSort] = useState(initSort);
  const [order, setOrder] = useState(initOrder);
  const [cost, setCost] = useState(initCost);
  const [openToday, setOpenToday] = useState(initOpenToday);
  const [contacts, setContacts] = useState(initContacts);

  // TODO check code
  // selection state (driven by config)
  const [selections, setSelections] = useState(() => ({
    states: new Set((stored?.states?.length ? stored.states : modelFilters.states) || []),
    amenities: new Set(
      (stored?.amenities?.length ? stored.amenities : modelFilters.amenities) || []
    ),
    types: new Set((stored?.types?.length ? stored.types : modelFilters.types) || []),
    designations: new Set(
      (stored?.designations?.length ? stored.designations : modelFilters.designations) || []
    ),
  }));

  // TODO check code
  // reconcile all selections whenever any catalog changes
  const prevCatalogSigs = useRef({
    states: signature(modelFilters.states),
    amenities: signature(modelFilters.amenities),
    types: signature(modelFilters.types),
    designations: signature(modelFilters.designations),
  });

  // TODO check code
  useEffect(() => {
    setSelections((prev) => {
      let changed = false;
      const next = { ...prev };

      for (const key of Object.keys(modelFilters)) {
        const sig = signature(modelFilters[key]);
        if (prevCatalogSigs.current[key] !== sig) {
          next[key] = clampSelection(prev[key], modelFilters[key]);
          prevCatalogSigs.current[key] = sig;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [modelFilters]);

  // TODO check code
  // “effective” selections (clamped) — computed in one pass
  const effective = useMemo(() => {
    const out = {};
    for (const key of Object.keys(modelFilters)) {
      out[key] = clampSelection(selections[key], modelFilters[key]);
    }
    return out;
  }, [selections, modelFilters]);

  // TODO check code
  // build `extra` in a generic way
  const extra = useMemo(() => {
    const payload = {};
    for (const key of Object.keys(modelFilters)) {
      if (!selectionModelFiltersGuards[key]()) continue; // skip if not relevant for this model
      const set = effective[key];
      if (set.size && set.size < modelFilters[key].length) payload[key] = [...set].sort();
    }
    if (searchTerm.trim()) payload.search = searchTerm.trim();
    return payload;
  }, [effective, modelFilters, selectionModelFiltersGuards, searchTerm]);

  // TODO check code
  /* ---------- loader (fetch + URL sync) ---------- */
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(initPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // TODO check code
  const extraSig = useMemo(() => stableStringify(extra), [extra]);
  const lastUrlQSRef = useRef('');

  // TODO check code
  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();

    (async () => {
      try {
        const p = new URLSearchParams({
          page: String(page),
          per_page: String(perPage),
          sort,
          order,
          zip,
        });

        // base filters by model
        if (model !== 'visitor-centers') p.set('cost', cost || 'all');
        if (model !== 'activities-events') p.set('open_today', openToday || 'either');
        if (model === 'visitor-centers') p.set('contacts', contacts || 'all');

        // selections + search from `extra`
        for (const [k, v] of Object.entries(extra)) {
          p.set(k, Array.isArray(v) ? v.join(',') : String(v));
        }

        const qs = p.toString();

        if (typeof window !== 'undefined') {
          const nextUrl = `${window.location.pathname}?${qs}`;
          const current = `${window.location.pathname}${window.location.search}`;
          if (nextUrl !== current) {
            window.history.replaceState({}, '', nextUrl);
            lastUrlQSRef.current = `?${qs}`;
          }
        }

        const res = await fetch(`${BASE_URL}/api/${model}?${qs}`, {
          signal: controller.signal,
          redirect: 'manual',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const items = json?.items ?? [];
        const tp = Math.max(1, Number(json?.total_pages ?? 1));
        const ti = Number(json?.total_items ?? 0);

        setInstances(items);
        setTotalPages(tp);
        setTotalItems(ti);
        if (page > tp) setPage(tp);
      } catch {
        setInstances([]);
        setTotalPages(1);
        setTotalItems(0);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, page, perPage, sort, order, zip, cost, openToday, contacts, extraSig]);

  useEffect(() => {
    saveLocalStorage(localStorageKey, {
      sort,
      order,
      cost,
      openToday,
      contacts,
      states: [...selections.states].sort(),
      amenities: [...selections.amenities].sort(),
      types: [...selections.types].sort(),
      designations: [...selections.designations].sort(),
    });
  }, [localStorageKey, sort, order, cost, openToday, contacts, selections]);

  // TODO check code
  /* ---------- UI helpers ---------- */
  const setSelection = (key, updater) =>
    setSelections((prev) => {
      const next = { ...prev };
      const curr = prev[key];
      const updated = typeof updater === 'function' ? updater(curr) : updater;
      next[key] = updated instanceof Set ? updated : new Set(updated);
      return next;
    });

  const selectAll = {
    selectAllStates: () => setSelection('states', new Set(modelFilters.states)),
    selectAllAmenities: () => setSelection('amenities', new Set(modelFilters.amenities)),
    selectAllTypes: () => setSelection('types', new Set(modelFilters.types)),
    selectAllDesignations: () => setSelection('designations', new Set(modelFilters.designations)),
  };
  const clearAll = {
    clearAllStates: () => setSelection('states', new Set()),
    clearAllAmenities: () => setSelection('amenities', new Set()),
    clearAllTypes: () => setSelection('types', new Set()),
    clearAllDesignations: () => setSelection('designations', new Set()),
  };

  const resetAll = () => {
    setSearchTerm('');
    setSort('proximity');
    setOrder('asc');
    setCost(model === 'visitor-centers' ? '' : 'all');
    setContacts(model === 'visitor-centers' ? 'all' : '');
    setOpenToday(model === 'activities-events' ? '' : 'either');
    clearAll.clearAllStates();
    clearAll.clearAllAmenities();
    clearAll.clearAllTypes();
    clearAll.clearAllDesignations();
  };

  // TODO check code
  // state list with search & “all selected” hiding
  const [stateQuery, setStateQuery] = useState('');
  const allStatesSelected = selections.states.size === modelFilters.states.length;
  const visibleStateOptions = useMemo(() => {
    const q = (stateQuery.trim() || '').toLowerCase();
    const noneSelected = selections.states.size === 0;
    const pool =
      allStatesSelected && !q
        ? []
        : noneSelected || q
          ? modelFilters.states
          : [...selections.states];
    return pool
      .filter((abbr) => {
        if (!q) return true;
        const full = (US_STATES[abbr] || '').toLowerCase();
        return (abbr || '').toLowerCase().includes(q) || full.includes(q);
      })
      .sort();
  }, [stateQuery, selections.states, modelFilters.states, allStatesSelected]);

  return {
    instances,
    loading,
    totalItems,
    page,
    setPage,
    totalPages,

    searchTerm,
    setSearchTerm,
    sort,
    setSort,
    order,
    setOrder,
    zip,
    setZip,

    cost,
    setCost,
    openToday,
    setOpenToday,
    contacts,
    setContacts,

    // selections (unchanged API)
    selectedStates: selections.states,
    setSelectedStates: (v) => setSelection('states', v),
    selectedAmenities: selections.amenities,
    setSelectedAmenities: (v) => setSelection('amenities', v),
    selectedTypes: selections.types,
    setSelectedTypes: (v) => setSelection('types', v),
    selectedDesignations: selections.designations,
    setSelectedDesignations: (v) => setSelection('designations', v),

    resetAll,
    selectAll,
    clearAll,

    stateQuery,
    setStateQuery,
    visibleStateOptions,

    // modelFilters (unchanged)
    allStates: modelFilters.states,
    allAmenities: modelFilters.amenities,
    allTypes: modelFilters.types,
    allDesignations: modelFilters.designations,
  };
}
