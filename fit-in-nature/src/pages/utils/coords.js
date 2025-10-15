export function parseLatLon(str) {
  if (!str || typeof str !== "string") return { lat: null, lon: null };
  let s = str.trim().toLowerCase();
  s = s.replaceAll("lat:", "").replaceAll("long:", "").replaceAll("lng:", "");
  s = s.replaceAll(" ", "");
  const [a, b] = s.split(",");
  const lat = a ? Number(a) : null;
  const lon = b ? Number(b) : null;
  if (!Number.isFinite(lat) || !Number.isFinite(lon))
    return { lat: null, lon: null };
  return { lat, lon };
}
