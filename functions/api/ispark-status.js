import { onRequestGet as occupancyResponse } from './ispark-occupancy.js';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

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
      diagnostic: data.diagnostic || null, exampleName: points[0]?.name || null, note
    }, { headers });
  } catch {
    return Response.json({ ok: false, status: 'check_failed' }, { headers, status: 503 });
  }
}
