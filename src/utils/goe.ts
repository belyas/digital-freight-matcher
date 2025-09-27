export function haversineDistanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371;
  const dLat = deg2rad(b.lat - a.lat);
  const dLon = deg2rad(b.lon - a.lon);
  const lat1 = deg2rad(a.lat);
  const lat2 = deg2rad(b.lat);
  const sinLat = Math.sin(dLat / 2) * Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const aHarv = sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(aHarv), Math.sqrt(1 - aHarv));
  return R * c;
}

export function deg2rad(deg: number) { return deg * (Math.PI / 180); }
