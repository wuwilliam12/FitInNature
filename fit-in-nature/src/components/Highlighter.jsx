import React, { useMemo } from 'react';

export default function Highlighter({
  text,
  query,
  minToken = 2,
  strong = false,
  pre = false,
  contact = false,
  phone = 'N/A',
  email = 'N/A',
}) {
  const { regex } = useMemo(() => {
    const q = (query || '').trim();
    if (!q) return { regex: null };

    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const toks = [
      ...new Set(
        q
          .split(/\s+/)
          .filter(Boolean)
          .map(esc)
          .filter((t) => t.length >= minToken)
      ),
    ];
    if (toks.length === 0) return { regex: null };

    return { regex: new RegExp(`(${toks.join('|')})`, 'ig') };
  }, [query, minToken]);

  if (text == null) return <>{'N/A'}</>;

  let content;

  if (!regex) {
    content = <>{text}</>;
  } else {
    const parts = [];
    let lastIndex = 0;

    const re = new RegExp(
      regex.source,
      regex.flags.includes('g') ? regex.flags : regex.flags + 'g'
    );

    for (const m of text.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;

      if (start > lastIndex) parts.push(text.slice(lastIndex, start));
      parts.push(
        <mark key={start} style={{ padding: 0, borderRadius: 0 }}>
          {text.slice(start, end)}
        </mark>
      );
      lastIndex = end;
    }

    if (lastIndex < text.length) parts.push(text.slice(lastIndex));
    content = <>{parts}</>;
  }

  if (strong) return <strong>{content}</strong>;
  else if (pre)
    return (
      <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{content}</pre>
    );
  else if (contact) {
    if (phone !== 'N/A' && email !== 'N/A')
      return (
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
          <a href={`tel:${phone}`}>{phone}</a>
          {' | '}
          <a href={`mailto:${email}`}>{email}</a>
        </pre>
      );
    else if (phone !== 'N/A') return <a href={`tel:${phone}`}>{phone}</a>;
    else if (email !== 'N/A') return <a href={`tel:${email}`}>{email}</a>;
  }
  return content;
}
