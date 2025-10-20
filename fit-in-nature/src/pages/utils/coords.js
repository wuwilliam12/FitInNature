export function parseLatLon(input) {
  if (!input) return { lat: null, lon: null };

  if (typeof input === 'object') {
    const lat = input.lat ?? input.latitude ?? (Array.isArray(input) ? input[1] : null);
    const lon = input.lon ?? input.lng ?? input.longitude ?? (Array.isArray(input) ? input[0] : null);
    return { lat: lat != null ? +lat : null, lon: lon != null ? +lon : null };
  }

  const s = String(input).trim();
  // extract first two numbers in order (lat, lon)
  const m = s.match(/-?\d+(?:\.\d+)?/g);
  if (m && m.length >= 2) return { lat: +m[0], lon: +m[1] };

  return { lat: null, lon: null };
}
