// TODO check code
import { useMemo } from "react";

/**
 * Highlighter
 * - text: string to render
 * - query: the debounced search string (can be empty)
 * - minToken: ignore tiny tokens (e.g., 1-char)
 * - pre: when true, wrap output in <pre> (no extra spacing)
 */
export default function Highlighter({ text, query, minToken = 2, pre = false }) {
  if (text == null) return <>{"N/A"}</>;

  const { regex } = useMemo(() => {
    const q = (query || "").trim();
    if (!q) return { regex: null };

    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const toks = [...new Set(q.split(/\s+/).filter(Boolean).map(esc).filter(t => t.length >= minToken))];
    if (toks.length === 0) return { regex: null };

    return { regex: new RegExp(`(${toks.join("|")})`, "ig") };
  }, [query, minToken]);

  let content;

  if (!regex) {
    content = <>{text}</>;
  } else {
    const parts = [];
    let lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (start > lastIndex) parts.push(text.slice(lastIndex, start));
      parts.push(<mark key={start}>{text.slice(start, end)}</mark>);
      lastIndex = end;
      if (regex.lastIndex === start) regex.lastIndex++;
    }
    if (lastIndex < text.length) parts.push(text.slice(lastIndex));
    content = <>{parts}</>;
  }

  // When pre=true, wrap the content in <pre> without adding extra spacing
  return pre ? (
    <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
      {content}
    </pre>
  ) : (
    content
  );
}
