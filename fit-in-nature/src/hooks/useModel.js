// TODO check code
// src/hooks/useModel.js
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLoader } from '../util/useLoader';

/* ---------- tiny utils ---------- */
const normalizeArray = (arr) =>
  Array.from(new Set((Array.isArray(arr) ? arr : []).map(String)))
    .filter(Boolean)
    .sort();

const signature = (arr) => JSON.stringify(normalizeArray(arr));

const loadLS = (k, fb) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null');
    return v ?? fb;
  } catch {
    return fb;
  }
};
const saveLS = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    // Do nothing
  }
};

const STATE_NAME_BY_ABBR = {
  AL: 'Alabama',
  AK: 'Alaska',
  AZ: 'Arizona',
  AR: 'Arkansas',
  CA: 'California',
  CO: 'Colorado',
  CT: 'Connecticut',
  DE: 'Delaware',
  FL: 'Florida',
  GA: 'Georgia',
  HI: 'Hawaii',
  ID: 'Idaho',
  IL: 'Illinois',
  IN: 'Indiana',
  IA: 'Iowa',
  KS: 'Kansas',
  KY: 'Kentucky',
  LA: 'Louisiana',
  ME: 'Maine',
  MD: 'Maryland',
  MA: 'Massachusetts',
  MI: 'Michigan',
  MN: 'Minnesota',
  MS: 'Mississippi',
  MO: 'Missouri',
  MT: 'Montana',
  NE: 'Nebraska',
  NV: 'Nevada',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NM: 'New Mexico',
  NY: 'New York',
  NC: 'North Carolina',
  ND: 'North Dakota',
  OH: 'Ohio',
  OK: 'Oklahoma',
  OR: 'Oregon',
  PA: 'Pennsylvania',
  RI: 'Rhode Island',
  SC: 'South Carolina',
  SD: 'South Dakota',
  TN: 'Tennessee',
  TX: 'Texas',
  UT: 'Utah',
  VT: 'Vermont',
  VA: 'Virginia',
  WA: 'Washington',
  WV: 'West Virginia',
  WI: 'Wisconsin',
  WY: 'Wyoming',
  DC: 'District of Columbia',
  PR: 'Puerto Rico',
};

export function useModel({ model, modelOptions = {} }) {
  const lsKey = `fin.filters.${model}`;

  // master option lists
  const allStates = useMemo(() => normalizeArray(modelOptions.states || []), [modelOptions.states]);
  const allAmenities = useMemo(
    () => normalizeArray(modelOptions.amenities || []),
    [modelOptions.amenities]
  );
  const allTypes = useMemo(() => normalizeArray(modelOptions.types || []), [modelOptions.types]);
  const allDesignations = useMemo(
    () => normalizeArray(modelOptions.designations || []),
    [modelOptions.designations]
  );

  // persisted selections
  const persisted = useMemo(() => loadLS(lsKey, null), [lsKey]);

  // UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [zip, setZip] = useState(localStorage.getItem('userZip') || '78705');

  const [sort, setSort] = useState(
    persisted?.sort || (model === 'activities-events' ? 'date' : 'name')
  );
  const [order, setOrder] = useState(persisted?.order || 'asc');

  const [cost, setCost] = useState(persisted?.cost ?? (model === 'visitor-centers' ? '' : 'all'));
  const [open_today, setToday] = useState(
    persisted?.open_today ?? (model === 'activities-events' ? '' : 'either')
  );
  const [contacts, setContacts] = useState(
    persisted?.contacts ?? (model === 'visitor-centers' ? 'all' : '')
  );

  const [statesSel, setStatesSel] = useState(
    new Set(persisted?.states?.length ? normalizeArray(persisted.states) : allStates)
  );
  const [amenSel, setAmenSel] = useState(
    new Set(persisted?.amenities?.length ? normalizeArray(persisted.amenities) : allAmenities)
  );
  const [typesSel, setTypesSel] = useState(
    new Set(persisted?.types?.length ? normalizeArray(persisted.types) : allTypes)
  );
  const [designationsSel, setDesignationsSel] = useState(
    new Set(
      persisted?.designations?.length ? normalizeArray(persisted.designations) : allDesignations
    )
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
  const statesSelEffective = useMemo(
    () => clampSelection(statesSel, allStates),
    [statesSel, allStates]
  );

  const amenSelEffective = useMemo(
    () => clampSelection(amenSel, allAmenities),
    [amenSel, allAmenities]
  );

  const typesSelEffective = useMemo(() => clampSelection(typesSel, allTypes), [typesSel, allTypes]);

  const designationsSelEffective = useMemo(
    () => clampSelection(designationsSel, allDesignations),
    [designationsSel, allDesignations]
  );

  useEffect(() => {
    const s = signature(allStates);
    if (prevSigs.current.s !== s) {
      const allowed = new Set(allStates);
      statesSelEffective((prev) => {
        const keep = Array.from(prev).filter((x) => allowed.has(x));
        return new Set(keep.length ? keep : allStates);
      });
      prevSigs.current.s = s;
    }
  }, [allStates, statesSelEffective]);

  useEffect(() => {
    const a = signature(allAmenities);
    if (prevSigs.current.a !== a) {
      const allowed = new Set(allAmenities);
      amenSelEffective(
        (prev) =>
          new Set(
            Array.from(prev).filter((x) => allowed.has(x)).length
              ? Array.from(prev).filter((x) => allowed.has(x))
              : allAmenities
          )
      );
      prevSigs.current.a = a;
    }
  }, [allAmenities, amenSelEffective]);

  useEffect(() => {
    const t = signature(allTypes);
    if (prevSigs.current.t !== t) {
      const allowed = new Set(allTypes);
      typesSelEffective(
        (prev) =>
          new Set(
            Array.from(prev).filter((x) => allowed.has(x)).length
              ? Array.from(prev).filter((x) => allowed.has(x))
              : allTypes
          )
      );
      prevSigs.current.t = t;
    }
  }, [allTypes, typesSelEffective]);

  useEffect(() => {
    const d = signature(allDesignations);
    if (prevSigs.current.d !== d) {
      const allowed = new Set(allDesignations);
      designationsSelEffective(
        (prev) =>
          new Set(
            Array.from(prev).filter((x) => allowed.has(x)).length
              ? Array.from(prev).filter((x) => allowed.has(x))
              : allDesignations
          )
      );
      prevSigs.current.d = d;
    }
  }, [allDesignations, designationsSelEffective]);

  // build extra (send only if not "all")
  const extra = useMemo(() => {
    const payload = {};
    if (statesSel.size && statesSel.size < allStates.length)
      payload.states = Array.from(statesSel).sort();
    if (model === 'visitor-centers' && amenSel.size && amenSel.size < allAmenities.length)
      payload.amenities = Array.from(amenSel).sort();
    if (model === 'activities-events' && typesSel.size && typesSel.size < allTypes.length)
      payload.types = Array.from(typesSel).sort();
    if (
      model === 'green-spaces' &&
      designationsSel.size &&
      designationsSel.size < allDesignations.length
    )
      payload.designations = Array.from(designationsSel).sort();

    // also include search when present (backend already looks for ?search=…)
    if (searchTerm.trim()) payload.search = searchTerm.trim();
    return payload;
  }, [
    model,
    statesSel,
    amenSel,
    typesSel,
    designationsSel,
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
    setTodayFromLoader(open_today);
  }, [open_today, setTodayFromLoader]);
  useEffect(() => {
    setContactsFromLoader(contacts);
  }, [contacts, setContactsFromLoader]);
  useEffect(() => {
    setZipFromLoader(zip);
  }, [zip, setZipFromLoader]);

  // persist to LS
  useEffect(() => {
    saveLS(lsKey, {
      sort,
      order,
      cost,
      open_today,
      contacts,
      states: Array.from(statesSel).sort(),
      amenities: Array.from(amenSel).sort(),
      types: Array.from(typesSel).sort(),
      designations: Array.from(designationsSel).sort(),
    });
  }, [
    lsKey,
    sort,
    order,
    cost,
    open_today,
    contacts,
    statesSel,
    amenSel,
    typesSel,
    designationsSel,
  ]);

  // helpers for UI
  const toggleInSet = (setFn) => (value) =>
    setFn((prev) => {
      const next = new Set(prev);
      next.has(value) ? next.delete(value) : next.add(value);
      return next;
    });

  const bulk = {
    selectAllStates: () => setStatesSel(new Set(allStates)),
    clearAllStates: () => setStatesSel(new Set()),
    selectAllAmenities: () => setAmenSel(new Set(allAmenities)),
    clearAllAmenities: () => setAmenSel(new Set()),
    selectAllTypes: () => setTypesSel(new Set(allTypes)),
    clearAllTypes: () => setTypesSel(new Set()),
    selectAllDesignations: () => setDesignationsSel(new Set(allDesignations)),
    clearAllDesignations: () => setDesignationsSel(new Set()),
  };

  const resetAll = () => {
    setSearchTerm('');
    setSort(model === 'activities-events' ? 'date' : 'name');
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
  const allStatesSelected = statesSel.size === allStates.length;
  const visibleStateOptions = useMemo(() => {
    const q = stateQuery.trim().toLowerCase();
    const noneSelected = statesSel.size === 0;
    const pool =
      allStatesSelected && !q
        ? []
        : allStatesSelected && q
          ? allStates
          : noneSelected
            ? allStates
            : Array.from(statesSel);
    return pool
      .filter((abbr) => {
        if (!q) return true;
        const full = (STATE_NAME_BY_ABBR[abbr] || '').toLowerCase();
        return abbr.toLowerCase().includes(q) || full.includes(q);
      })
      .sort();
  }, [stateQuery, statesSel, allStates, allStatesSelected]);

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
    open_today,
    setToday,
    contacts,
    setContacts,

    statesSel,
    setStatesSel,
    amenSel,
    setAmenSel,
    typesSel,
    setTypesSel,
    designationsSel,
    setDesignationsSel,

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
