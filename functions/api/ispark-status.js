import { onRequestGet as occupancyResponse } from './ispark-occupancy.js';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

async function catalogStatus(request, env) {
  if (!env?.ASSETS?.fetch) return null;
  try {
    const url = new URL('/data/parking-ispark.json', request.url);
    const response = await env.ASSETS.fetch(url.toString());
    if (!response.ok) return null;
    const catalog = await response.json();
    if (!Array.isArray(catalog.points) || !/^\d{4}-\d{2}-\d{2}$/.test(catalog.retrievedOn)) return null;
    return { parkingCount: catalog.points.length, retrievedOn: catalog.retrievedOn };
  } catch {
    return null;
  }
}

// Use the same cache, bounded adapter and KV fallback as the map without
// sending a second request through the Pages deployment's public URL.
export async function onRequestGet({ request, env }) {
  try {
    const response = await occupancyResponse({ request, env });
    const data = await response.json();
    const points = data.points;
    if (!Array.isArray(points)) throw Error('Invalid occupancy response');
    const fallback = data.upstreamUnavailable === true;
    const unavailable = data.unavailable === true;
    const status = unavailable ? 'unavailable' : fallback ? 'stored_snapshot' : points.length ? 'source_response' : 'empty';
    const catalog = unavailable ? await catalogStatus(request, env) : null;
    const note = unavailable ? 'İBB kaynağına ulaşılamadı ve kullanılabilir kayıtlı veri bulunamadı.'
      : fallback ? 'İBB kaynağına ulaşılamadı. Doğrulanmamış kayıtlı veri gösteriliyor.'
      : points.length ? 'Kaynak yanıt verdi. Yalnızca güncel kayıtlar canlı olarak işaretlenir.'
      : 'Kaynak yanıtında kullanılabilir kayıt bulunamadı.';

    return Response.json({
      ok: points.length > 0, status, source: data.source || null,
      parkingCount: points.length,
      verifiedLiveCount: points.filter(point => point.verifiedLive === true).length,
      receivedAt: data.receivedAt || null, snapshotAgeMinutes: data.snapshotAgeMinutes ?? null,
      upstreamUnavailable: fallback || unavailable,
      diagnostic: data.diagnostic || null, exampleName: points[0]?.name || null, catalog, note
    }, { headers });
  } catch {
    return Response.json({ ok: false, status: 'check_failed' }, { headers, status: 503 });
  }
}
