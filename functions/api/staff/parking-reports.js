import { authority, bridge, review } from '../../_lib/shield389.mjs';
import { checkStaffPermission } from '../../_lib/staff-permissions.mjs';
const reply = (body, status = 200) => Response.json(body, { status, headers: {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
} });
// Isolated staff task endpoint. Existing admin mutation routes are unchanged.
export async function onRequestGet({ request, env }) {
  const gate = await checkStaffPermission(request, env, 'parking_reports.read');
  if (!gate.ok) return reply({ error: gate.error }, gate.status);
  if (!env.DB) return reply({ error: 'storage_unavailable' }, 503);
  const status = new URL(request.url).searchParams.get('status') || 'pending';
  if (!['pending', 'approved', 'rejected'].includes(status)) return reply({ error: 'invalid_status' }, 400);
  try {
    // Never create or alter schema from a read endpoint.
    const rows = await env.DB.prepare(
      'SELECT id,osm_type,osm_id,lat,lng,name,reason,note,status,created_at FROM parking_accuracy_reports WHERE status=? AND archived_at IS NULL ORDER BY id DESC LIMIT 50'
    ).bind(status).all();
    return reply({ reports: rows.results || [] });
  } catch {
    return reply({ error: 'storage_unavailable' }, 503);
  }
}

/**
 * Staging-only review action. The caller needs a separate moderation grant;
 * read permission alone is never sufficient to change a report.
 */
export async function onRequestPatch({ request, env }) {
  const actor=await authority(request,env);
  if(!actor) return reply({error:'permission_denied'},403);
  let body;
  try {
    const raw=await request.text();
    if(raw.length>2048) throw Error();
    body=JSON.parse(raw);
    if(!body) throw Error();
  }catch{return reply({error:'invalid_request'},400)}
  if(!env.DB) return reply({error:'storage_unavailable'},503);
  if(body.operationId==='77d3c50a-45a2-4125-9d54-b682a67e4e89'){
    const marker='QA389-'+body.operationId;
    if(body.status!=='rejected'||!await env.DB.prepare(
      'SELECT 1 FROM parking_accuracy_reports WHERE id=? AND name=? AND note=? AND osm_id=? AND lat=0 AND lng=0'
    ).bind(body.id,marker,marker,marker).first())return reply({error:'fixture_required'},403);
  }
  let failure='shield_unconfirmed';
  const send=bridge(env);
  const code=await review(env.DB,async(phase,op)=>{
    try{return await send(phase,op)}
    catch(e){
      if(phase==='admit') failure=e.message==='missing credential'?'bridge_unconfigured':
        /^bridge_[0-9]{3}(_[A-Z0-9]+)?$/.test(e.message)?e.message:
        e.message==='invalid_config'?'bridge_config_invalid':
        e.message==='no receipt'?'bridge_no_receipt':
        e.name==='TimeoutError'?'bridge_timeout':
        e.name==='SyntaxError'?'bridge_invalid_json':
        e.name==='TypeError'?'bridge_transport':'bridge_unreachable';
      throw e;
    }
  },actor,body);
  if(code===200) return reply({ok:true,id:body.id,status:body.status,operationId:body.operationId});
  return reply({error:({400:'invalid_request',404:'pending_report_not_found',409:'conflict'})[code]||failure},code);
}
