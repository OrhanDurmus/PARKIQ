import { verifiedAdmin } from './admin-access.mjs';

const idPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const tables = {
  contact: 'contact_support_requests',
  appeal: 'blocked_account_appeals'
};
const statuses = new Set(['open', 'reviewed', 'closed']);
const reply = (data, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
});

export function supportHandlers(source) {
  const table = tables[source];
  if (!Object.hasOwn(tables, source)) throw Error('Unknown support inbox');

  return {
    async onRequestGet({ request, env }) {
      if (!await verifiedAdmin(request, env)) return reply({ ok: false, error: 'forbidden' }, 403);
      if (!env.DB) return reply({ ok: false, error: 'storage_unavailable' }, 503);
      try {
        const topic = source === 'contact' ? ', t.topic' : '';
        const { results } = await env.DB.prepare(
          `SELECT t.id, t.email, t.message, t.status, t.created_at${topic}, r.message AS admin_reply, r.replied_at
           FROM ${table} t LEFT JOIN support_admin_replies r ON r.request_id=t.id
           ORDER BY t.created_at DESC, t.id LIMIT 100`
        ).all();
        return reply({ ok: true, items: results || [] });
      } catch {
        return reply({ ok: false, error: 'storage_unavailable' }, 503);
      }
    },
    async onRequestPost({ request, env }) {
      if (!await verifiedAdmin(request, env)) return reply({ ok: false, error: 'forbidden' }, 403);
      if (!env.DB) return reply({ ok: false, error: 'storage_unavailable' }, 503);
      const body = await request.json().catch(() => null);
      const id = body?.id;
      if (typeof id !== 'string' || !idPattern.test(id)) return reply({ ok: false, error: 'invalid_request' }, 400);
      try {
        if (body.action === 'reply') {
          const message = typeof body.message === 'string' ? body.message.trim() : '';
          if (message.length < 2 || message.length > 2000) {
            return reply({ ok: false, error: 'invalid_request' }, 400);
          }
          const [updated] = await env.DB.batch([
            env.DB.prepare(`UPDATE ${table} SET status='reviewed' WHERE id=? AND status='open'`).bind(id),
            env.DB.prepare(
              `INSERT INTO support_admin_replies(request_id,message,replied_at)
               SELECT ?,?,? WHERE changes()=1
               ON CONFLICT(request_id) DO UPDATE SET message=excluded.message,replied_at=excluded.replied_at`
            ).bind(id, message, Date.now())
          ]);
          return updated.meta.changes ? reply({ ok: true }) : reply({ ok: false, error: 'ticket_not_open' }, 409);
        }
        if (!statuses.has(body.status)) return reply({ ok: false, error: 'invalid_request' }, 400);
        const result = await env.DB.prepare(`UPDATE ${table} SET status=? WHERE id=?`).bind(body.status, id).run();
        return result.meta.changes ? reply({ ok: true }) : reply({ ok: false, error: 'not_found' }, 404);
      } catch {
        return reply({ ok: false, error: 'storage_unavailable' }, 503);
      }
    }
  };
}
