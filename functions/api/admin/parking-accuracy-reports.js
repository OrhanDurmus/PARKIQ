import { verifiedAdmin } from '../../_lib/admin-access.mjs';
import { checkDelegatedStaffSession } from '../../_lib/staff-permissions.mjs';

const reply = (data, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
});

async function authorize(request, env, permission) {
  if (new URL(request.url).pathname.startsWith('/admin/api/')) return verifiedAdmin(request, env);
  // Legacy API callers still need their explicit allowlist entry as well as
  // the server-verified staff grant. Park report data never relies on JWT metadata.
  const staff = await checkDelegatedStaffSession(request, env, permission);
  if (!staff.ok) return null;
  const allowed = String(env.PARKING_REPORT_ADMIN_IDS || '').split(',').map(value => value.trim()).filter(Boolean);
  return allowed.includes(staff.user.id) ? { userId: staff.user.id } : null;
}

export async function onRequestGet({ request, env }) {
  if (!await authorize(request, env, 'parking_reports.read')) return reply({ error: 'Yönetim yetkisi gerekli.' }, 403);
  if (!env.DB) return reply({ error: 'Veritabanı bağlı değil.' }, 503);
  const status = new URL(request.url).searchParams.get('status') || 'pending';
  if (!['pending', 'approved', 'rejected', 'archived'].includes(status)) return reply({ error: 'Geçersiz durum.' }, 400);
  try {
    const fields = 'id,osm_type,osm_id,lat,lng,name,reason,note,status,created_at,archived_at';
    const rows = status === 'archived'
      ? await env.DB.prepare(`SELECT ${fields} FROM parking_accuracy_reports WHERE archived_at IS NOT NULL ORDER BY archived_at DESC LIMIT 100`).all()
      : await env.DB.prepare(`SELECT ${fields} FROM parking_accuracy_reports WHERE status=? AND archived_at IS NULL ORDER BY id DESC LIMIT 100`).bind(status).all();
    return reply({ ok: true, reports: rows.results || [] });
  } catch {
    return reply({ error: 'Bildirimler okunamadı.' }, 503);
  }
}

export async function onRequestPatch({ request, env }) {
  const actor = await authorize(request, env, 'parking_reports.moderate');
  if (!actor) return reply({ error: 'Yönetim yetkisi gerekli.' }, 403);
  if (!env.DB?.batch) return reply({ error: 'İşlem geçmişi kullanılamıyor.' }, 503);
  const data = await request.json().catch(() => null);
  const { id, status, reason = null } = data || {};
  if (!Number.isSafeInteger(id) || id < 1 || !['approved', 'rejected'].includes(status) ||
      (reason !== null && !['not_parking','not_public','wrong_location','closed','other'].includes(reason))) {
    return reply({ error: 'Geçersiz kayıt veya karar.' }, 400);
  }
  try {
    const [decision, audit] = await env.DB.batch([
      env.DB.prepare("UPDATE parking_accuracy_reports SET status=?,reason=COALESCE(?,reason) WHERE id=? AND status='pending' AND archived_at IS NULL").bind(status, reason, id),
      env.DB.prepare("INSERT INTO parking_report_review_audit (report_id,actor_user_id,decision,reviewed_at) SELECT ?,?,?,datetime('now') WHERE changes()=1").bind(id, actor.userId, status)
    ]);
    if (!decision.meta.changes) return reply({ error: 'Bekleyen bildirim bulunamadı.' }, 404);
    if (audit.meta.changes !== 1) return reply({ error: 'İşlem geçmişi kullanılamıyor.' }, 503);
    return reply({ ok: true, status });
  } catch {
    return reply({ error: 'Karar kaydedilemedi.' }, 503);
  }
}

async function archive({ request, env }, archived) {
  if (!await authorize(request, env, 'parking_reports.moderate')) return reply({ error: 'Yönetim yetkisi gerekli.' }, 403);
  if (!env.DB) return reply({ error: 'Veritabanı bağlı değil.' }, 503);
  const data = await request.json().catch(() => null);
  if (!Number.isSafeInteger(data?.id) || data.id < 1) return reply({ error: 'Geçersiz kayıt.' }, 400);
  try {
    // Archiving does not change review status or approved map exclusions.
    const query = archived
      ? "UPDATE parking_accuracy_reports SET archived_at=datetime('now') WHERE id=? AND archived_at IS NULL"
      : 'UPDATE parking_accuracy_reports SET archived_at=NULL WHERE id=? AND archived_at IS NOT NULL';
    const result = await env.DB.prepare(query).bind(data.id).run();
    if (!result.meta.changes) return reply({ error: 'Uygun bildirim bulunamadı.' }, 404);
    return reply(archived ? { ok: true, archived: true } : { ok: true, restored: true });
  } catch {
    return reply({ error: 'Arşiv durumu kaydedilemedi.' }, 503);
  }
}

export const onRequestDelete = context => archive(context, true);
export const onRequestPut = context => archive(context, false);
