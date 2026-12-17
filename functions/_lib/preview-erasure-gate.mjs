export const previewHost='staging-rotapark-unified.rotapark-staging.pages.dev';
const project='https://dwlphvkcmvuroljxcdnq.supabase.co';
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
export async function verifyPreviewErasure(env,{fetcher=(input,init)=>fetch(input,init),clock=Date.now, note=()=>{}}={}){
 try{
 note('binding');
 if(String(env.SUPABASE_URL||'').replace(/\/$/,'')!==project||!env.SUPABASE_ANON_KEY||!env.DB?.withSession)return false;
 note('checkpoint');
 const db=env.DB.withSession('first-primary');
 const current=()=>db.prepare("SELECT attempt,ok,state,token FROM rp_sync_v1 WHERE id=1").first();
 const initial=await current();
 if(!trustedCheckpoint(initial,clock()))return false;
 note('witness_fetch');
 const upstream=await fetcher(project+'/rest/v1/rpc/rp_preview_sync_snapshot',{
  method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),
  headers:{apikey:env.SUPABASE_ANON_KEY,'Content-Type':'application/json','Cache-Control':'no-store, no-cache, max-age=0','x-rp-proof':initial.token},body:'{}'
 });
 note('witness_http_'+upstream.status);
 if(!upstream.ok||Number(upstream.headers.get('Age')||'0')!==0||/^(HIT|STALE|UPDATING)$/i.test(upstream.headers.get('CF-Cache-Status')||''))return false;
 note('witness_shape');
 const proof=await upstream.json();
 if(!Array.isArray(proof)||proof.length<1||proof.length>limit)return false;
 const expected=new Map();
 for(const item of proof){
  if(!item||typeof item.r!=='string'||!uuid.test(item.r)||!validDigest(item.d)||
     !Number.isSafeInteger(item.t)||item.t<1||item.t>Math.ceil(clock()/1000)||expected.has(item.r))return false;
  expected.set(item.r,item.d);
 }
 note('d1_batch');
 const batch=await db.batch([
  db.prepare("SELECT attempt,ok,state,token FROM rp_sync_v1 WHERE id=1"),
  db.prepare("SELECT receipt,digest,started,finished FROM rp_preview_erasure_log LIMIT 501")
 ]);
 const latest=batch?.[0]?.results?.[0],rows=batch?.[1]?.results;
 note('d1_match');
 if(!trustedCheckpoint(latest,clock())||signature(latest)!==signature(initial)||
    !Array.isArray(rows)||rows.length!==expected.size)return false;
 for(const row of rows){
  if(!row||!expected.has(row.receipt)||expected.get(row.receipt)!==row.digest||
     !Number.isSafeInteger(row.started)||row.started<1||!Number.isSafeInteger(row.finished)||
     row.finished<row.started||row.finished*1000>clock())return false;
  expected.delete(row.receipt);
 }
 return expected.size===0;
 }catch(e){note(e?.name==='TimeoutError'?'timeout':e?.name==='TypeError'?'transport_type_error':'runtime_error');return false;}
}
export function gateClosed(){
 return Response.json({ok:false,error:'preview_erasure_unverified'},{status:503,headers:{'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Retry-After':'120'}});
}
export async function guardPreviewRequest({request,env,next},options){
 let stage;
 if(requiresErasureProof(request)&&!await verifyPreviewErasure(env,{...options,note:s=>{stage=s}})){
  const response=gateClosed();
  if(new URL(request.url).pathname==='/api/deletion-request')return Response.json({error:'preview_erasure_unverified',stage},{status:503,headers:response.headers});
  return response;
 }
 return next();
}
