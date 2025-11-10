// TODO check code
import { useEffect, useMemo, useRef, useState } from 'react';
import { BASE_URL } from '../api/config';
import { US_STATES } from '../constants';

/* ---------- HELPERS ---------- */
const signature = (arr) => JSON.stringify(arr);

const loadLocalStorage = (key) => {
  return JSON.parse(localStorage.getItem(key) || 'null') ?? null;
};
const saveLocalStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Stable stringify (for dependency keys)
function stableStringify(obj) {
  if (obj == null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return '[' + obj.map(stableStringify).join(',') + ']';
  const keys = Object.keys(obj).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(obj[k])).join(',') + '}';
}

// clamp a selected Set to items in allowedList (or fall back to "all")
function clampSelection(selectedSet = new Set(), allowedList = []) {
  const allowed = new Set(allowedList);
  const kept = [...selectedSet].filter((x) => allowed.has(x));
  return new Set(kept.length ? kept : allowedList);
}

export function useModel({ model, options = {} }) {
  const localStorageKey = `fin.filters.${model}`;
  const stored = useMemo(() => loadLocalStorage(localStorageKey), [localStorageKey]);

  const allStates = useMemo(() => options.states || [], [options.states]);
  const allAmenities = useMemo(() => options.amenities || [], [options.amenities]);
  const allTypes = useMemo(() => options.types || [], [options.types]);
  const allDesignations = useMemo(() => options.designations || [], [options.designations]);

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

  const [selectedStates, setSelectedStates] = useState(
    new Set((stored?.states?.length ? stored.states : allStates) || [])
  );
  const [selectedAmenities, setSelectedAmenities] = useState(
    new Set((stored?.amenities?.length ? stored.amenities : allAmenities) || [])
  );
  const [selectedTypes, setSelectedTypes] = useState(
    new Set((stored?.types?.length ? stored.types : allTypes) || [])
  );
  const [selectedDesignations, setSelectedDesignations] = useState(
    new Set((stored?.designations?.length ? stored.designations : allDesignations) || [])
  );

  // reconcile when option catalogs change
  const prevSigs = useRef({
    s: signature(allStates),
    a: signature(allAmenities),
    t: signature(allTypes),
    d: signature(allDesignations),
  });

  useEffect(() => {
    const s = signature(allStates);
    if (prevSigs.current.s !== s) {
      setSelectedStates((prev) => clampSelection(prev, allStates));
      prevSigs.current.s = s;
    }
  }, [allStates]);

  useEffect(() => {
    const a = signature(allAmenities);
    if (prevSigs.current.a !== a) {
      setSelectedAmenities((prev) => clampSelection(prev, allAmenities));
      prevSigs.current.a = a;
    }
  }, [allAmenities]);

  useEffect(() => {
    const t = signature(allTypes);
    if (prevSigs.current.t !== t) {
      setSelectedTypes((prev) => clampSelection(prev, allTypes));
      prevSigs.current.t = t;
    }
  }, [allTypes]);

  useEffect(() => {
    const d = signature(allDesignations);
    if (prevSigs.current.d !== d) {
      setSelectedDesignations((prev) => clampSelection(prev, allDesignations));
      prevSigs.current.d = d;
    }
  }, [allDesignations]);

  // derived “effective” selections
  const selectedStatesEffective = useMemo(
    () => clampSelection(selectedStates, allStates),
    [selectedStates, allStates]
  );
  const selectedAmenitiesEffective = useMemo(
    () => clampSelection(selectedAmenities, allAmenities),
    [selectedAmenities, allAmenities]
  );
  const selectedTypesEffective = useMemo(
    () => clampSelection(selectedTypes, allTypes),
    [selectedTypes, allTypes]
  );
  const selectedDesignationsEffective = useMemo(
    () => clampSelection(selectedDesignations, allDesignations),
    [selectedDesignations, allDesignations]
  );

  // build “extra” payload for the fetcher
  const extra = useMemo(() => {
    const payload = {};
    if (selectedStatesEffective.size && selectedStatesEffective.size < allStates.length)
      payload.states = Array.from(selectedStatesEffective).sort();

    if (
      model === 'visitor-centers' &&
      selectedAmenitiesEffective.size &&
      selectedAmenitiesEffective.size < allAmenities.length
    )
      payload.amenities = Array.from(selectedAmenitiesEffective).sort();

    if (
      model === 'activities-events' &&
      selectedTypesEffective.size &&
      selectedTypesEffective.size < allTypes.length
    )
      payload.types = Array.from(selectedTypesEffective).sort();

    if (
      model === 'green-spaces' &&
      selectedDesignationsEffective.size &&
      selectedDesignationsEffective.size < allDesignations.length
    )
      payload.designations = Array.from(selectedDesignationsEffective).sort();

    if (searchTerm.trim()) payload.search = searchTerm.trim();
    return payload;
  }, [
    model,
    selectedStatesEffective,
    selectedAmenitiesEffective,
    selectedTypesEffective,
    selectedDesignationsEffective,
    allStates.length,
    allAmenities.length,
    allTypes.length,
    allDesignations.length,
    searchTerm,
  ]);

  /* ---------- loader (previously useLoader) ---------- */
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(initPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const extraSig = useMemo(() => stableStringify(extra), [extra]);
  const extraObj = useMemo(() => extra, [extra]);
  const lastUrlQSRef = useRef('');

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

        if (model !== 'visitor-centers') p.set('cost', cost || 'all');
        if (model !== 'activities-events') p.set('open_today', openToday || 'either');
        if (model === 'visitor-centers') p.set('contacts', contacts || 'all');

        if (Array.isArray(extraObj.states) && extraObj.states.length) {
          p.set('states', extraObj.states.join(','));
        }
        if (Array.isArray(extraObj.amenities) && extraObj.amenities.length) {
          p.set('amenities', extraObj.amenities.join(','));
        }
        if (Array.isArray(extraObj.types) && extraObj.types.length) {
          p.set('types', extraObj.types.join(','));
        }
        if (Array.isArray(extraObj.designations) && extraObj.designations.length) {
          p.set('designations', extraObj.designations.join(','));
        }

        Object.entries(extraObj).forEach(([key, val]) => {
          if (
            !['states', 'amenities', 'types', 'designations'].includes(key) &&
            val !== undefined &&
            val !== null &&
            val !== ''
          ) {
            p.set(key, String(val));
          }
        });

        const qs = p.toString();

        // keep URL in sync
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

  /* ---------- persistence ---------- */
  useEffect(() => {
    saveLocalStorage(localStorageKey, {
      sort,
      order,
      cost,
      openToday,
      contacts,
      states: Array.from(selectedStates).sort(),
      amenities: Array.from(selectedAmenities).sort(),
      types: Array.from(selectedTypes).sort(),
      designations: Array.from(selectedDesignations).sort(),
    });
  }, [
    localStorageKey,
    sort,
    order,
    cost,
    openToday,
    contacts,
    selectedStates,
    selectedAmenities,
    selectedTypes,
    selectedDesignations,
  ]);

  /* ---------- UI helpers ---------- */
  const toggleInSet = (setFn) => (value) =>
    setFn((prev) => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });

  const bulk = {
    selectAllStates: () => setSelectedStates(new Set(allStates)),
    clearAllStates: () => setSelectedStates(new Set()),
    selectAllAmenities: () => setSelectedAmenities(new Set(allAmenities)),
    clearAllAmenities: () => setSelectedAmenities(new Set()),
    selectAllTypes: () => setSelectedTypes(new Set(allTypes)),
    clearAllTypes: () => setSelectedTypes(new Set()),
    selectAllDesignations: () => setSelectedDesignations(new Set(allDesignations)),
    clearAllDesignations: () => setSelectedDesignations(new Set()),
  };

  const resetAll = () => {
    setSearchTerm('');
    setSort('proximity');
    setOrder('asc');
    setCost(model === 'visitor-centers' ? '' : 'all');
    setContacts(model === 'visitor-centers' ? 'all' : '');
    setOpenToday(model === 'activities-events' ? '' : 'either');
    bulk.clearAllStates();
    bulk.clearAllAmenities();
    bulk.clearAllTypes();
    bulk.clearAllDesignations();
  };

  // State list visible in the UI (with search & “all selected” hiding)
  const [stateQuery, setStateQuery] = useState('');
  const allStatesSelected = selectedStates.size === allStates.length;
  const visibleStateOptions = useMemo(() => {
    const q = (stateQuery.trim() || '').toLowerCase();
    const noneSelected = selectedStates.size === 0;
    const pool =
      allStatesSelected && !q ? [] : noneSelected || q ? allStates : Array.from(selectedStates);
    return pool
      .filter((abbr) => {
        if (!q) return true;
        const full = (US_STATES[abbr] || '').toLowerCase();
        return (abbr || '').toLowerCase().includes(q) || full.includes(q);
      })
      .sort();
  }, [stateQuery, selectedStates, allStates, allStatesSelected]);

  /* ---------- return (same shape as before) ---------- */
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

    selectedStates,
    setSelectedStates,
    selectedAmenities,
    setSelectedAmenities,
    selectedTypes,
    setSelectedTypes,
    selectedDesignations,
    setSelectedDesignations,

    extra,
    resetAll,
    toggleInSet,
    bulk,

    stateQuery,
    setStateQuery,
    visibleStateOptions,

    allStates,
    allAmenities,
    allTypes,
    allDesignations,
  };
}
