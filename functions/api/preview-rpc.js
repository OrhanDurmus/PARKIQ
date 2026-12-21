import { nativeStagingRequest, nativeOrigin } from '../_lib/native-staging.mjs';
import { gateClosed, previewHost, previewProject } from '../_lib/preview-erasure-gate.mjs';
import { previewErasureHeaders } from '../_lib/preview-erasure-headers.mjs';

const allowed = new Set([
  'rotapark_my_role', 'rotapark_find_user', 'rotapark_list_staff', 'rotapark_list_role_audit',
  'rotapark_list_members', 'rotapark_founder_ban_reason', 'rotapark_staff_blocked_members',
  'rotapark_management_member_action', 'rotapark_founder_get_permission_audit',
  'rotapark_founder_get_role_permissions'
]);
const headers = { 'Cache-Control': 'private, no-store', 'CDN-Cache-Control': 'no-store' };
const reject = (status, message) => Response.json({ message }, { headers, status });

export async function onRequestPost({ request, env, data }) {
  const url = new URL(request.url);
  const native = nativeStagingRequest(request);
  if (url.origin !== 'https://' + previewHost && !native) return reject(404, 'Not found');
  if (request.headers.get('Origin') !== (native ? nativeOrigin : url.origin)) return reject(403, 'Origin denied');
  const name = url.searchParams.get('name');
  if ((native && name !== 'rotapark_my_role') || !allowed.has(name)) return reject(404, 'Not found');
  const authorization = request.headers.get('Authorization');
  if (!/^Bearer \S+$/.test(authorization || '')) return reject(401, 'Authentication required');

  if (Number(request.headers.get('Content-Length')) > 8192) return reject(413, 'Request body too large');
  const body = await request.text().catch(() => null);
  if (body === null) return reject(400, 'Invalid request body');
  if (body.length > 8192) return reject(413, 'Request body too large');
  try {
    const params = JSON.parse(body);
    if (!params || typeof params !== 'object' || Array.isArray(params)) return reject(400, 'Invalid request body');
  } catch { return reject(400, 'Invalid request body'); }

  try {
    const proof = await previewErasureHeaders(request, env, data);
    const upstream = await fetch(previewProject + '/rest/v1/rpc/' + name, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000), body,
      headers: { Authorization: authorization, apikey: env.SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...proof }
    });
    // Preview's compatibility date does not guarantee redirect: 'error'. Never follow redirects.
    if (upstream.status < 200 || (upstream.status >= 300 && upstream.status < 400)) return gateClosed();
    const result = await upstream.json();
    return Response.json(result, { headers, status: upstream.status });
  } catch { return gateClosed(); }
}
