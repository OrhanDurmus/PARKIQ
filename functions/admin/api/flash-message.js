import { verifiedAdmin } from '../../_lib/admin-access.mjs';
import { key, historyPrefix, archive, json, publishFlashMessage } from '../../_lib/flash-message.mjs';

const unauthorized = () => json({ ok: false, error: 'admin_authorization_required' }, 403);
const unavailable = () => json({ ok: false, error: 'storage_unavailable' }, 503);

async function announcementStats(db) {
  if (!db) return null;
  try {
    const stats = await db.prepare(
      'SELECT announcement_id,event,COUNT(*) AS total FROM flash_message_events GROUP BY announcement_id,event'
    ).all();
    const counts = new Map();
    for (const row of stats.results || []) {
      const current = counts.get(row.announcement_id) || { views: 0, acks: 0 };
      current[row.event === 'ack' ? 'acks' : 'views'] = row.total;
      counts.set(row.announcement_id, current);
    }
    return counts;
  } catch {
    return null;
  }
}

export async function onRequestGet({ request, env }) {
  if (!await verifiedAdmin(request, env)) return unauthorized();
  const kv = env.ISPARK_SNAPSHOTS;
  if (!kv?.get) return unavailable();
  try {
    const current = await kv.get(key, 'json');
    const message = current?.expiresAt > Date.now() ? current : null;
    if (new URL(request.url).searchParams.get('view') !== 'history') return json({ ok: true, message });
    const listing = await kv.list({ prefix: historyPrefix, limit: 100 });
    const records = (await Promise.all(listing.keys.map(item => kv.get(item.name, 'json'))))
      .filter(Boolean).sort((a, b) => b.createdAt - a.createdAt);
    const counts = await announcementStats(env.DB);
    const history = records.map(record => ({
      ...record,
      stats: counts ? counts.get(record.id) || { views: 0, acks: 0 } : null
    }));
    return json({ ok: true, history, statsUnavailable: !counts, partial: !listing.list_complete, activeId: message?.id || null });
  } catch {
    return unavailable();
  }
}

export async function onRequestPost({ request, env }) {
  if (!await verifiedAdmin(request, env)) return unauthorized();
  try {
    return await publishFlashMessage(request, env);
  } catch {
    return unavailable();
  }
}

export async function onRequestDelete({ request, env }) {
  if (!await verifiedAdmin(request, env)) return unauthorized();
  const kv = env.ISPARK_SNAPSHOTS;
  if (!kv?.get || !kv?.delete) return unavailable();
  try {
    const current = await kv.get(key, 'json');
    if (current) await archive(kv, { ...current, removedAt: Date.now(), removalReason: 'admin_removed' });
    await kv.delete(key);
    return json({ ok: true });
  } catch {
    return unavailable();
  }
}
