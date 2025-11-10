// TODO check code
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLoader } from './useLoader';
import { US_STATES } from '../constants';

const signature = (arr) => JSON.stringify(arr);

const loadLocalStorage = (key) => {
  return JSON.parse(localStorage.getItem(key) || 'null') ?? null;
};
const saveLocalStorage = (k, v) => {
  localStorage.setItem(k, JSON.stringify(v));
};

export function useModel({ model, options = {} }) {
  const localStorageKey = `fin.filters.${model}`;

  const allStates = useMemo(() => options.states || [], [options.states]);
  const allAmenities = useMemo(() => options.amenities || [], [options.amenities]);
  const allTypes = useMemo(() => options.types || [], [options.types]);
  const allDesignations = useMemo(() => options.designations || [], [options.designations]);

  // stored selections
  const stored = useMemo(() => loadLocalStorage(localStorageKey), [localStorageKey]);

  // UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [zip, setZip] = useState(localStorage.getItem('userZip') || '78705');

  const [sort, setSort] = useState(stored?.sort || 'proximity');
  const [order, setOrder] = useState(stored?.order || 'asc');

  const [cost, setCost] = useState(stored?.cost ?? (model === 'visitor-centers' ? '' : 'all'));
  const [openToday, setToday] = useState(
    stored?.openToday ?? (model === 'activities-events' ? '' : 'either')
  );
  const [contacts, setContacts] = useState(
    stored?.contacts ?? (model === 'visitor-centers' ? 'all' : '')
  );

  const [selectedStates, setSelectedStates] = useState(
    new Set(stored?.states?.length ? stored.states : allStates)
  );
  const [selectedAmenities, setSelectedAmenities] = useState(
    new Set(stored?.amenities?.length ? stored.amenities : allAmenities)
  );
  const [selectedTypes, setSelectedTypes] = useState(
    new Set(stored?.types?.length ? stored.types : allTypes)
  );
  const [selectedDesignations, setSelectedDesignations] = useState(
    new Set(stored?.designations?.length ? stored.designations : allDesignations)
  );

  // reconcile when lists change
  const prevSigs = useRef({
    s: signature(allStates),
    a: signature(allAmenities),
    t: signature(allTypes),
    d: signature(allDesignations),
  });

  function clampSelection(selectedSet = new Set(), allowedList = []) {
    const allowed = new Set(allowedList);
    const kept = [...selectedSet].filter((x) => allowed.has(x));
    return new Set(kept.length ? kept : allowedList);
  }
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

  useEffect(() => {
    const s = signature(allStates);
    if (prevSigs.current.s !== s) {
      const allowed = new Set(allStates);
      selectedStatesEffective((prev) => {
        const keep = Array.from(prev).filter((x) => allowed.has(x));
        return new Set(keep.length ? keep : allStates);
      });
      prevSigs.current.s = s;
    }
  }, [allStates, selectedStatesEffective]);

  useEffect(() => {
    const a = signature(allAmenities);
    if (prevSigs.current.a !== a) {
      const allowed = new Set(allAmenities);
      selectedAmenitiesEffective(
        (prev) =>
          new Set(
            Array.from(prev).filter((x) => allowed.has(x)).length
              ? Array.from(prev).filter((x) => allowed.has(x))
              : allAmenities
          )
      );
      prevSigs.current.a = a;
    }
  }, [allAmenities, selectedAmenitiesEffective]);

  useEffect(() => {
    const t = signature(allTypes);
    if (prevSigs.current.t !== t) {
      const allowed = new Set(allTypes);
      selectedTypesEffective(
        (prev) =>
          new Set(
            Array.from(prev).filter((x) => allowed.has(x)).length
              ? Array.from(prev).filter((x) => allowed.has(x))
              : allTypes
          )
      );
      prevSigs.current.t = t;
    }
  }, [allTypes, selectedTypesEffective]);

  useEffect(() => {
    const d = signature(allDesignations);
    if (prevSigs.current.d !== d) {
      const allowed = new Set(allDesignations);
      selectedDesignationsEffective(
        (prev) =>
          new Set(
            Array.from(prev).filter((x) => allowed.has(x)).length
              ? Array.from(prev).filter((x) => allowed.has(x))
              : allDesignations
          )
      );
      prevSigs.current.d = d;
    }
  }, [allDesignations, selectedDesignationsEffective]);

  // build extra (send only if not "all")
  const extra = useMemo(() => {
    const payload = {};
    if (selectedStates.size && selectedStates.size < allStates.length)
      payload.states = Array.from(selectedStates).sort();
    if (
      model === 'visitor-centers' &&
      selectedAmenities.size &&
      selectedAmenities.size < allAmenities.length
    )
      payload.amenities = Array.from(selectedAmenities).sort();
    if (model === 'activities-events' && selectedTypes.size && selectedTypes.size < allTypes.length)
      payload.types = Array.from(selectedTypes).sort();
    if (
      model === 'green-spaces' &&
      selectedDesignations.size &&
      selectedDesignations.size < allDesignations.length
    )
      payload.designations = Array.from(selectedDesignations).sort();

    // alocalStorageo include search when present (backend already looks for ?search=…)
    if (searchTerm.trim()) payload.search = searchTerm.trim();
    return payload;
  }, [
    model,
    selectedStates,
    selectedAmenities,
    selectedTypes,
    selectedDesignations,
    allStates.length,
    allAmenities.length,
    allTypes.length,
    allDesignations.length,
    searchTerm,
  ]);

  // PUSH state down to loader by “mirroring” its controlled knobs
  // We reuse your existing loader API by letting it own the fetch and URL sync.
  const {
    instances,
    loading,
    page,
    setPage,
    totalPages,
    totalItems,

    // mirrorables (we forward our controlled values into the loader via effects below)
    // eslint-disable-next-line no-unused-vars
    sort: _,
    setSort: setSortFromLoader,
    // eslint-disable-next-line no-unused-vars
    order: __,
    setOrder: setOrderFromLoader,
    // eslint-disable-next-line no-unused-vars
    costFilter: ___,
    setCostFilter: setCostFromLoader,
    // eslint-disable-next-line no-unused-vars
    todayFilter: ____,
    setTodayFilter: setTodayFromLoader,
    // eslint-disable-next-line no-unused-vars
    contactsFilter: _____,
    setContactsFilter: setContactsFromLoader,
    // eslint-disable-next-line no-unused-vars
    zip: ______,
    setZip: setZipFromLoader,
  } = useLoader({ model, extra });

  // keep loader in sync with our controlled state
  useEffect(() => {
    setSortFromLoader(sort);
  }, [sort, setSortFromLoader]);
  useEffect(() => {
    setOrderFromLoader(order);
  }, [order, setOrderFromLoader]);
  useEffect(() => {
    setCostFromLoader(cost);
  }, [cost, setCostFromLoader]);
  useEffect(() => {
    setTodayFromLoader(openToday);
  }, [openToday, setTodayFromLoader]);
  useEffect(() => {
    setContactsFromLoader(contacts);
  }, [contacts, setContactsFromLoader]);
  useEffect(() => {
    setZipFromLoader(zip);
  }, [zip, setZipFromLoader]);

  // persist to LS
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

  // helpers for UI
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
    setToday(model === 'activities-events' ? '' : 'either');
    bulk.clearAllStates();
    bulk.clearAllAmenities();
    bulk.clearAllTypes();
    bulk.clearAllDesignations();
  };

  // state list visible in the UI (with search & “all selected” hiding)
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

  return {
    // data
    instances,
    loading,
    totalItems,
    page,
    setPage,
    totalPages,

    // ui state
    searchTerm,
    setSearchTerm,
    sort,
    setSort,
    order,
    setOrder,
    zip,
    setZip,

    // filters
    cost,
    setCost,
    openToday,
    setToday,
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

    // derived & helpers
    extra,
    resetAll,
    toggleInSet,
    bulk,

    // state search UI helpers
    stateQuery,
    setStateQuery,
    visibleStateOptions,

    // option catalogs
    allStates,
    allAmenities,
    allTypes,
    allDesignations,
  };
}
