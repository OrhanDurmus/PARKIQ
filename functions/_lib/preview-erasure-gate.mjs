export const previewHost='staging-rotapark-unified.rotapark-staging.pages.dev';
export const previewProject='https://dwlphvkcmvuroljxcdnq.supabase.co';
const limit=500, maxAge=240000;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const digest=/^[a-f0-9]{64}$/;
const validDigest=d=>d===null||(typeof d==='string'&&digest.test(d));
const publicGet=new Set(['auth-config','parking','parking-exclusions','ispark-status','ispark-occupancy']);
const privatePage=new Set(['account','hesap-silme','admin','staff','business','isletme']);
export function requiresErasureProof(request){
 const url=new URL(request.url);
 if(url.hostname!==previewHost)return false;
 if(url.protocol!=='https:'||url.port)return true;
 let path;
 try{path=decodeURIComponent(url.pathname).toLowerCase();}catch{return true;}
 if(/[%\\]/.test(path))return true;
 const segments=path.split('/').filter(Boolean);
 if(privatePage.has(segments[0]))return true;
 if(segments[0]!=='api')return false;
 return !(['GET','HEAD'].includes(request.method)&&!request.headers.has('Authorization')&&segments.length===2&&publicGet.has(segments[1].replace(/\.js$/,'')));
}
function trustedCheckpoint(row,now){
 return row?.state==='verified'&&Number.isSafeInteger(row.attempt)&&row.attempt>0&&
 Number.isSafeInteger(row.ok)&&row.ok>0&&row.attempt<=row.ok*1000+999&&
 row.ok*1000<=now&&now-row.ok*1000<=maxAge&&
 typeof row.token==='string'&&/^[a-f0-9-]{72}$/.test(row.token);
}
const signature=row=>[row.attempt,row.ok,row.state,row.token].join('|');
export async function readPreviewErasureProof(env,{fetcher=(input,init)=>fetch(input,init),clock=Date.now,onReject=()=>{}}={}){
 const rejected=reason=>{console.warn('rp_preview_proof_rejected',reason);onReject(reason);return null;};
 try{
 if(String(env.SUPABASE_URL||'').replace(/\/$/,'')!==previewProject||!env.SUPABASE_ANON_KEY||!env.DB?.withSession)return rejected('config_or_session');
 const db=env.DB.withSession('first-primary');
 const current=()=>db.prepare("SELECT attempt,ok,state,token FROM rp_sync_v1 WHERE id=1").first();
 const initial=await current();
 if(!trustedCheckpoint(initial,clock()))return rejected('checkpoint_initial');
 const upstream=await fetcher(previewProject+'/rest/v1/rpc/rp_preview_sync_snapshot',{
  method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),
  headers:{apikey:env.SUPABASE_ANON_KEY,'Content-Type':'application/json','Cache-Control':'no-store, no-cache, max-age=0','x-rp-proof':initial.token},body:'{}'
 });
 if(!upstream.ok||Number(upstream.headers.get('Age')||'0')!==0||/^(HIT|STALE|UPDATING)$/i.test(upstream.headers.get('CF-Cache-Status')||''))return rejected('upstream_status_or_cache');
 const proof=await upstream.json();
 if(!Array.isArray(proof)||proof.length<1||proof.length>limit)return rejected('upstream_shape');
 const expected=new Map();
 for(const item of proof){
  if(!item||typeof item.r!=='string'||!uuid.test(item.r)||!validDigest(item.d)||
     !Number.isSafeInteger(item.t)||item.t<1||item.t>Math.ceil(clock()/1000)||expected.has(item.r))return rejected('upstream_item');
  expected.set(item.r,item.d);
 }
 const batch=await db.batch([
  db.prepare("SELECT attempt,ok,state,token FROM rp_sync_v1 WHERE id=1"),
  db.prepare("SELECT receipt,digest,started,finished FROM rp_preview_erasure_log LIMIT 501")
 ]);
 const latest=batch?.[0]?.results?.[0],rows=batch?.[1]?.results;
 if(!trustedCheckpoint(latest,clock())||signature(latest)!==signature(initial)||
    !Array.isArray(rows)||rows.length!==expected.size)return rejected('checkpoint_changed_or_count');
 for(const row of rows){
  if(!row||!expected.has(row.receipt)||expected.get(row.receipt)!==row.digest||
     !Number.isSafeInteger(row.started)||row.started<1||!Number.isSafeInteger(row.finished)||
     row.finished<row.started||row.finished*1000>clock())return rejected('ledger_mismatch');
  expected.delete(row.receipt);
 }
 if(expected.size!==0)return rejected('ledger_unmatched');
 const manifest=rows.map(({receipt,digest})=>`${receipt}:${digest??'-'}`).sort().join('\n');
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(manifest));
 return {token:initial.token,manifest:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')};
 }catch{return rejected('exception');}
}
export async function verifyPreviewErasure(env,options){
 return Boolean(await readPreviewErasureProof(env,options));
}
export function gateClosed(){
 return Response.json({ok:false,error:'preview_erasure_unverified'},{status:503,headers:{'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Retry-After':'120'}});
}
export async function guardPreviewRequest({request,env,next,data},options){
 if(requiresErasureProof(request)){
  const proof=await readPreviewErasureProof(env,options);
  if(!proof)return gateClosed();
  if(data)data.previewErasureProof=proof;
 }
 return next();
}
