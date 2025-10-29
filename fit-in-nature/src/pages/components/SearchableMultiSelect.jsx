import { useMemo, useRef, useState } from "react";

export function SearchableMultiSelect({
  label,
  options,                 // [{ value, label }]
  selected,                // Record<string, boolean>
  onToggle,                // (value) => void
  placeholder = "Type to search…",
  minChars = 1,            // show list only when query length >= minChars
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  const showList = query.trim().length >= minChars;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;           // used only if showList === true
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q)
    );
  }, [query, options]);

  const selectedList = useMemo(
    () => options.filter((o) => !!selected[o.value]),
    [options, selected]
  );

  const onKeyDown = (e) => {
    if (e.key === "Enter" && showList && filtered.length) {
      e.preventDefault();
      onToggle(filtered[0].value);
      // keep or clear the query as you prefer:
      // setQuery("");
    }
  };

  return (
    <section className="mb-3">
      <div className="fw-bold mb-2">{label}</div>

      {/* Selected chips (always visible if any) */}
      {selectedList.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-2">
          {selectedList.map((o) => (
            <span key={o.value} className="badge bg-light text-dark border">
              {o.label}
              <button
                type="button"
                className="btn-close btn-close-sm ms-2"
                aria-label={`Remove ${o.label}`}
                onClick={() => onToggle(o.value)}
                style={{ verticalAlign: "middle" }}
              />
            </span>
          ))}
        </div>
      )}

      {/* Search input */}
      <input
        ref={inputRef}
        type="search"
        className="form-control"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
      />

      {/* Only show the list once user has typed enough characters */}
      {showList ? (
        <div
          className="border rounded mt-2"
          style={{ maxHeight: 220, overflow: "auto" }}
          role="listbox"
          aria-label={`${label} options`}
        >
          {filtered.length === 0 ? (
            <div className="text-muted small p-2">No matches</div>
          ) : (
            filtered.map((o) => (
              <label
                key={o.value}
                className="d-flex align-items-center gap-2 p-2 border-bottom user-select-none"
                style={{ cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={!!selected[o.value]}
                  onChange={() => onToggle(o.value)}
                  aria-checked={!!selected[o.value]}
                />
                <span>{o.label}</span>
              </label>
            ))
          )}
        </div>
      ) : (
        <div className="text-muted small mt-2">
          {``}
        </div>
      )}
    </section>
  );
}
