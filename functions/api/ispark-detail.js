// One İBB detail request per selected official facility; the list feed is not a freshness signal.
const SOURCE = 'https://api.ibb.gov.tr/ispark/ParkDetay';
const WINDOW = 15 * 60_000;
const idPattern = /^[1-9][0-9]{0,7}$/;
const number = raw => (typeof raw === 'number' || (typeof raw === 'string' && /^-?\d+(?:\.\d+)?$/.test(raw.trim()))) ? Number(raw) : NaN;

function sourceTime(value) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(String(value ?? '').trim());
  if (!match) return NaN;
  const [, day, month, year, hour, min, sec] = match;
  const local = `${year}-${month}-${day}T${hour}:${min}:${sec}`;
  const stamp = Date.parse(local + '+03:00');
  return Number.isFinite(stamp) && new Date(stamp + 10_800_000).toISOString().slice(0, 19) === local ? stamp : NaN;
}

export function normalizeIsparkDetail(payload, id, now = Date.now()) {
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

  const stamp = sourceTime(row.updateDate);
  const capacity = number(row.capacity), free = number(row.emptyCapacity);
  const valid = Number.isSafeInteger(capacity) && capacity > 0 && Number.isSafeInteger(free) && free >= 0 && free <= capacity;
  const occupancy = valid && row.isOpen !== 0 && row.isOpen !== '0' && now >= stamp && now - stamp < WINDOW
    ? {capacity, free, occupied: capacity - free, updatedAt: new Date(stamp).toISOString()}
    : null;
  return {id, lat, lng, tariff, occupancy};
}

// Only the dedicated diagnostic hostname records outcomes; no request IDs,
// coordinates, source bodies, credentials, or raw exceptions are logged.
function logStagingIsparkDetail(request, outcome) {
  if (new URL(request.url).hostname === 'otopark-test.rotapark.com.tr') {
    console.info('rotapark-ispark-detail-probe', outcome);
  }
}

const pending = new Map();
async function getDetail(id, request) {
  const key = new Request(new URL('/api/ispark-detail?id=' + id, request.url));
  const cache = globalThis.caches?.default;
  try {
    const saved = await cache?.match(key);
    if (saved) return await saved.json();
  } catch { /* an edge cache failure must not block the source */ }
  const started = Date.now();
  const signal = AbortSignal.timeout(4500);
  let stage = 'connect', upstreamStatus = null, detail;
  try {
    const response = await fetch(SOURCE + '?id=' + id, {headers: {Accept: 'application/json'}, signal});
    upstreamStatus = response.status;
    if (!response.ok) {
      stage = 'http';
      throw new Error('İBB unavailable');
    }
    stage = 'read';
    const body = await response.text();
    stage = 'parse';
    const payload = JSON.parse(body);
    stage = 'validate';
    detail = normalizeIsparkDetail(payload, id);
  } catch (error) {
    const reason = signal.aborted || error?.name === 'TimeoutError' ? 'timeout'
      : stage === 'http' ? 'upstream_http_error'
      : stage === 'parse' ? 'invalid_json'
      : stage === 'validate' ? 'invalid_record' : 'network_error';
    logStagingIsparkDetail(request, {stage, reason, upstreamStatus, elapsedMs: Date.now() - started});
    throw error;
  }
  if (!detail) {
    logStagingIsparkDetail(request, {stage, reason: 'unverified_facility', upstreamStatus, elapsedMs: Date.now() - started});
    return null;
  }
  logStagingIsparkDetail(request, {stage, reason: 'ok', upstreamStatus, elapsedMs: Date.now() - started});
  try {
    await cache?.put(key, Response.json(detail, {headers: {'Cache-Control': 'public, max-age=60'}}));
  } catch { /* the next request may retry without cache */ }
  return detail;
}

export async function onRequestGet({request}) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') ?? '';
  const options = {headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}};
  if (!idPattern.test(id) || url.searchParams.getAll('id').length !== 1) return Response.json({error: 'invalid_id'}, {...options, status: 400});
  const key = url.origin + '/' + id;
  try {
    if (!pending.has(key)) pending.set(key, getDetail(id, request).finally(() => pending.delete(key)));
    const detail = await pending.get(key);
    if (!detail) return Response.json({error: 'unverified_facility'}, {...options, status: 404});
    const age = Date.now() - Date.parse(detail.occupancy?.updatedAt ?? '');
    const occupancy = age >= 0 && age < WINDOW ? detail.occupancy : null;
    return Response.json({...detail, occupancy}, options);
  } catch {
    return Response.json({error: 'source_unavailable'}, {...options, status: 503});
  }
}
