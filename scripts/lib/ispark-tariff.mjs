// Import-time tariff parsing only. Never capture occupancy from the source.
const number = raw => (typeof raw === 'number' || (typeof raw === 'string' && /^-?\d+(?:\.\d+)?$/.test(raw.trim()))) ? Number(raw) : NaN;

export function normalizeIsparkTariff(payload, id) {
  if (!Array.isArray(payload) || payload.length !== 1) return null;
  const row = payload[0];
  if (!row || String(row.parkID) !== id || typeof row.parkName !== 'string' || !row.parkName.trim()) return null;
  const lat = number(row.lat), lng = number(row.lng);
  if (!(lat >= 40.7 && lat <= 41.7 && lng >= 27.5 && lng <= 30)) return null;

  const tariff = [];
  for (const part of String(row.tariff ?? '').slice(0, 1500).split(';')) {
    const match = /^\s*(\d{1,2}\s*-\s*\d{1,2}\s*Saat|Tam Gün)\s*:\s*(\d{1,6})(?:,(\d{2}))?\s*$/i.exec(part);
    if (!match) continue;
    const label = match[1].replace(/\s*-\s*/g, '–').replace(/\s+/g, ' ');
    const amount = Number(match[2]) + Number(match[3] ?? 0) / 100;
    const previous = tariff.find(item => item.label.toLowerCase() === label.toLowerCase());
    if (previous && previous.amount !== amount) return null;
    if (!previous) tariff.push({label, amount});
  }

  return {id, lat, lng, tariff};
}
