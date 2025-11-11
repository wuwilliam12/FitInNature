import { useEffect, useMemo, useRef, useState } from 'react';
import { BASE_URL } from '../api/config';
import { US_STATES } from '../constants';

const signature = (arr) => JSON.stringify(arr);
const loadLocalStorage = (key) => JSON.parse(localStorage.getItem(key) || 'null') ?? null;
const saveLocalStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const clampSelection = (selected, allowed) => {
  const keep = [...selected].filter((x) => allowed.includes(x));
  return new Set(keep);
};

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

  const sigStates = useMemo(() => signature(allStates), [allStates]);
  const sigAmenities = useMemo(() => signature(allAmenities), [allAmenities]);
  const sigTypes = useMemo(() => signature(allTypes), [allTypes]);
  const sigDesignations = useMemo(() => signature(allDesignations), [allDesignations]);

  useEffect(() => {
    setSelectedStates((prev) => clampSelection(prev, allStates));
  }, [sigStates, allStates]);
  useEffect(() => {
    setSelectedAmenities((prev) => clampSelection(prev, allAmenities));
  }, [sigAmenities, allAmenities]);
  useEffect(() => {
    setSelectedTypes((prev) => clampSelection(prev, allTypes));
  }, [sigTypes, allTypes]);
  useEffect(() => {
    setSelectedDesignations((prev) => clampSelection(prev, allDesignations));
  }, [sigDesignations, allDesignations]);

  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(initPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const lastUrl = useRef('');

  const selectionSigStates = useMemo(() => signature([...selectedStates].sort()), [selectedStates]);
  const selectionSigAmenities = useMemo(
    () => signature([...selectedAmenities].sort()),
    [selectedAmenities]
  );
  const selectionSigTypes = useMemo(() => signature([...selectedTypes].sort()), [selectedTypes]);
  const selectionSigDesignations = useMemo(
    () => signature([...selectedDesignations].sort()),
    [selectedDesignations]
  );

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

        const addSubset = (k, set, all) => {
          if (!all.length) return;
          const kept = [...set].filter((x) => all.includes(x));
          if (kept.length && kept.length < all.length) p.set(k, kept.sort().join(','));
        };
        addSubset('states', selectedStates, allStates);
        if (model === 'visitor-centers') addSubset('amenities', selectedAmenities, allAmenities);
        if (model === 'activities-events') addSubset('types', selectedTypes, allTypes);
        if (model === 'green-spaces')
          addSubset('designations', selectedDesignations, allDesignations);

        if (searchTerm.trim()) p.set('search', searchTerm.trim());

        const qs = p.toString();

        if (typeof window !== 'undefined') {
          const next = `${window.location.pathname}?${qs}`;
          if (next !== lastUrl.current) {
            window.history.replaceState({}, '', next);
            lastUrl.current = next;
          }
        }

        const res = await fetch(`${BASE_URL}/api/${model}?${qs}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        setInstances(json?.items ?? []);
        const tp = Math.max(1, Number(json?.total_pages ?? 1));
        setTotalPages(tp);
        setTotalItems(Number(json?.total_items ?? 0));
        if (page > tp) setPage(tp);
      } catch (e) {
        if (e?.name !== 'AbortError') {
          setInstances([]);
          setTotalPages(1);
          setTotalItems(0);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    model,
    page,
    perPage,
    sort,
    order,
    zip,
    cost,
    openToday,
    contacts,
    searchTerm,
    selectionSigStates,
    selectionSigAmenities,
    selectionSigTypes,
    selectionSigDesignations,
    sigStates,
    sigAmenities,
    sigTypes,
    sigDesignations,
  ]);

  useEffect(() => {
    saveLocalStorage(localStorageKey, {
      sort,
      order,
      cost,
      openToday,
      contacts,
      states: [...selectedStates].sort(),
      amenities: [...selectedAmenities].sort(),
      types: [...selectedTypes].sort(),
      designations: [...selectedDesignations].sort(),
    });
  }, [
    localStorageKey,
    sort,
    order,
    cost,
    openToday,
    contacts,
    selectionSigStates,
    selectionSigAmenities,
    selectionSigTypes,
    selectionSigDesignations,
  ]);

  const selectAll = {
    selectAllStates: () => setSelectedStates(new Set(allStates)),
    selectAllAmenities: () => setSelectedAmenities(new Set(allAmenities)),
    selectAllTypes: () => setSelectedTypes(new Set(allTypes)),
    selectAllDesignations: () => setSelectedDesignations(new Set(allDesignations)),
  };
  const clearAll = {
    clearAllStates: () => setSelectedStates(new Set()),
    clearAllAmenities: () => setSelectedAmenities(new Set()),
    clearAllTypes: () => setSelectedTypes(new Set()),
    clearAllDesignations: () => setSelectedDesignations(new Set()),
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

  const [stateQuery, setStateQuery] = useState('');
  const allStatesSelected = selectedStates.size === allStates.length;
  const visibleStateOptions = useMemo(() => {
    const q = stateQuery.trim().toLowerCase();
    const none = selectedStates.size === 0;
    const pool = allStatesSelected && !q ? [] : none || q ? allStates : [...selectedStates];
    return pool
      .filter(
        (abbr) =>
          !q || abbr.toLowerCase().includes(q) || (US_STATES[abbr] || '').toLowerCase().includes(q)
      )
      .sort();
  }, [stateQuery, selectedStates, allStates, allStatesSelected]);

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

    resetAll,
    selectAll,
    clearAll,

    stateQuery,
    setStateQuery,
    visibleStateOptions,

    allStates,
    allAmenities,
    allTypes,
    allDesignations,
  };
}
