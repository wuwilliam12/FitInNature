// src/utils/images.js
export function firstImageFrom(src) {
  if (!src) return null;

  // already an array?
  if (Array.isArray(src)) {
    if (src.length === 0) return null;
    // strings
    if (typeof src[0] === "string") return src[0];
    // objects from NPS {url: "..."}
    if (src[0] && typeof src[0] === "object" && src[0].url) return src[0].url;
    // unknown object — try url key anyway
    const u = src.find(x => x && typeof x === "object" && x.url)?.url;
    if (u) return u;
  }

  // string? try JSON first, then CSV
  if (typeof src === "string") {
    try {
      const parsed = JSON.parse(src);
      const fromParsed = firstImageFrom(parsed);
      if (fromParsed) return fromParsed;
    } catch (_) {}
    const fromCsv = src
      .split(",")
      .map(s => s.trim())
      .find(s => /^https?:\/\//i.test(s));
    if (fromCsv) return fromCsv;
  }

  return null;
}
