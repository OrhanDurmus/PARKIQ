import { verifiedAdmin } from './admin-access.mjs';
import { checkStaffPermission } from './staff-permissions.mjs';
const project='https://dwlphvkcmvuroljxcdnq.supabase.co';
export const preview='staging-rotapark-unified.rotapark-staging.pages.dev';
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export async function authority(request,env) {
  if(new URL(request.url).hostname!==preview || env.SUPABASE_URL?.replace(/\/$/,'')!==project) return null;
  const founder=await verifiedAdmin(request,env);
  if(!founder) return null;
  const gate=await checkStaffPermission(request,env,'parking_reports.moderate');
  return gate.ok && gate.userId===founder.userId ? founder.userId : null;
}

export function bridge(env,kind='parking') {
  const key=env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return async (phase,operation)=>{
    if(!key) throw Error('missing credential');
    if(!/^[A-Za-z0-9._-]+$/.test(key)) throw Error('invalid_config');
    const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'};
    if(!key.startsWith('sb_secret_')) headers.Authorization='Bearer '+key;
    const response=await fetch(project+(kind==='resume'?'/rest/v1/rp_preview_flash_resume_389?select=result':kind==='flash'?'/rest/v1/rp_preview_flash_389?select=result':'/rest/v1/rp_preview_parking_389?select=result'),{
      method:'POST',headers,redirect:'manual',signal:AbortSignal.timeout(6500),
      body:JSON.stringify(kind==='resume'?{actor:operation.actor}:{...operation,phase})
    });
    if(!response.ok) {
      const code=(await response.json().catch(()=>null))?.code;
      throw Error('bridge_'+response.status+(/^(PGRST[0-9]{3}|[A-Z0-9]{5})$/.test(code)?'_'+code:''));
    }
    const rows=await response.json();
    if(rows.length!==1||!rows[0].result?.state) throw Error('no receipt');
    return rows[0].result;
  };
}

export async function review(db,send,actor,{id,status,operationId}) {
  if(!actor) return 403;
  if(!Number.isSafeInteger(id)||id<1||!['approved','rejected'].includes(status)||
     typeof operationId!=='string'||!uuid.test(operationId)) return 400;
  const data=JSON.stringify(['parking-review',actor,id,status]);
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
  const fingerprint=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  const call=phase=>send(phase,{actor,operation_id:operationId,fingerprint});
  const primary=()=>db.withSession ? db.withSession('first-primary') : db;
  const evidence=async()=>!!await primary().prepare(
    'SELECT 1 FROM parking_shield_receipts s JOIN parking_report_review_audit a ON a.id=s.audit_id '+
    'JOIN parking_accuracy_reports r ON r.id=a.report_id WHERE s.operation_id=? AND s.fingerprint=? '+
    'AND a.actor_user_id=? AND r.id=? AND a.decision=? AND r.status=a.decision '+
    'AND (SELECT count(*) FROM parking_report_review_audit WHERE report_id=r.id)=1'
  ).bind(operationId,fingerprint,actor,id,status).first();
  let admission;
  try { admission=await call('admit'); } catch { return 503; }
  try {
    if(admission.state==='completed') {
      if(admission.status===404) return 404;
      return admission.status===200 && await evidence() ? 200 : 503;
    }
    if(['running','uncertain'].includes(admission.state)){
      if(!await evidence()) return 503;
      const end=await call('resolve');
      return end.state==='completed'&&end.status===200 ? 200 : 503;
    }
    if(admission.state!=='admitted') return 409;
    const session=primary();
    const results=await session.batch([
      session.prepare("UPDATE parking_accuracy_reports SET status=? WHERE id=? AND status='pending' AND archived_at IS NULL").bind(status,id),
      session.prepare('INSERT INTO parking_report_review_audit(report_id,actor_user_id,decision,reviewed_at) SELECT ?,?,?,datetime(\'now\') WHERE changes()=1').bind(id,actor,status),
      session.prepare('INSERT INTO parking_shield_receipts(operation_id,fingerprint,audit_id) SELECT ?,?,last_insert_rowid() WHERE changes()=1').bind(operationId,fingerprint)
    ]);
    if(results.length!==3||results.some(r=>r.success===false)) throw Error('batch');
    const changes=results.map(r=>r.meta.changes);
    if(changes.every(n=>n===0)){
      const missing=await call('missing');
      return missing.state==='completed'&&missing.status===404?404:503;
    }
    if(changes.some(n=>n!==1)||!await evidence()) throw Error('unverified');
    const end=await call('commit');
    if(end.state!=='completed'||end.status!==200) throw Error('unconfirmed');
    return 200;
  }catch{
    if(admission.state==='admitted') try{await call('uncertain')}catch{}
    return 503;
  }
}
