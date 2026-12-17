import { verifyPreviewErasure } from '../../functions/_lib/preview-erasure-gate.mjs';
import { reserveErasure } from '../../functions/_lib/erasure-log.mjs';
import { eraseCommunityFixture } from '../../functions/_lib/erase-community-fixture.mjs';
import { runPreviewScheduledErasure } from './scheduled-erasure-adapter.mjs';
export default {
 fetch(){return new Response(null,{status:404})},
 async scheduled(event,env){
 const {DB}=env;
 const q=(s,...a)=>a.length?DB.prepare(s).bind(...a):DB.prepare(s);
 await q('SELECT receipt FROM rp_preview_erasure_log LIMIT 1').first();
 await q('CREATE TABLE IF NOT EXISTS rp_sync_v1(id INTEGER PRIMARY KEY CHECK(id=1),token TEXT,verifier TEXT,attempt INTEGER,ok INTEGER,state TEXT)').run();
 let config=await q('SELECT token FROM rp_sync_v1 WHERE id=1').first();
 if(!config){
 const token=crypto.randomUUID()+crypto.randomUUID();
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const verifier=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
 await q("INSERT OR IGNORE INTO rp_sync_v1(id,token,verifier,state) VALUES(1,?,?,'enroll')",token,verifier).run();return;
 }
 if(env.ISPARK_SNAPSHOTS){
  try{
   const SUPABASE_URL='https://dwlphvkcmvuroljxcdnq.supabase.co', SUPABASE_ANON_KEY='sb_publishable_444xF45TO5xQ9yLcJ-mLHA_ePDuMcyd';
   const rpc=async(name,body)=>{
    const r=await fetch(SUPABASE_URL+'/rest/v1/rpc/'+name,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),
    headers:{apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json','Cache-Control':'no-store','x-rp-proof':config.token},body:JSON.stringify(body)});
    if(!r.ok)throw Error('finalizer rpc');
    return r.json();
   };
   const result=await runPreviewScheduledErasure({DB,KV:env.ISPARK_SNAPSHOTS,rpc,
    canStart:()=>verifyPreviewErasure({DB,SUPABASE_URL,SUPABASE_ANON_KEY}),reserve:reserveErasure,erase:eraseCommunityFixture});
   if(result!=='idle')console.info('rp8 finalizer',result);
  }catch{console.warn('rp8 finalizer pending');}
 }
 const epoch=event.scheduledTime;
 const lock=await q("UPDATE rp_sync_v1 SET attempt=?,state='closed' WHERE id=1 AND (attempt IS NULL OR attempt<?) RETURNING id",epoch,epoch).first();
 if(!lock)return;
 const snapshot=async()=>{
 const r=await fetch('https://dwlphvkcmvuroljxcdnq.supabase.co/rest/v1/rpc/rp_preview_sync_snapshot',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),headers:{apikey:'sb_publishable_444xF45TO5xQ9yLcJ-mLHA_ePDuMcyd','content-type':'application/json','x-rp-proof':config.token},body:'{}'});
 if(!r.ok)throw Error('offline '+r.status);const a=await r.json();if(!Array.isArray(a)||!a.length||a.length>500)throw Error('scope');return a;
 };
 const a=await snapshot(),m=new Map(a.map(x=>[x.r,x]));if(m.size!==a.length)throw Error('duplicate');
 const rows=async()=> (await q('SELECT receipt,digest,finished FROM rp_preview_erasure_log LIMIT 501').all()).results;
 const writes=[];
 for(const x of a){if(!/^[a-f0-9-]{36}$/.test(x.r)||!Number.isSafeInteger(x.t)||x.t<1||(x.d!==null&&!/^[0-9a-f]{64}$/.test(x.d)))throw Error('shape');}
 for(const y of await rows()){
 const x=m.get(y.receipt);
 if(!x||x.d!==null&&x.d!==y.digest)throw Error('divergent');
 if(!y.finished||x.d===null&&y.digest)writes.push(q('UPDATE rp_preview_erasure_log SET finished=coalesce(finished,max(started,?)),digest=? WHERE receipt=? AND digest IS ?',x.t,x.d,x.r,y.digest));
 m.delete(y.receipt);
 }
 for(const x of m.values())writes.push(q('INSERT INTO rp_preview_erasure_log(receipt,digest,started,finished) VALUES(?,?,?,?)',x.r,x.d,x.t,x.t));
 if(writes.length)await DB.batch(writes);
 const b=await snapshot(),c=await rows();if(JSON.stringify(a)!==JSON.stringify(b)||c.length!==b.length||c.some(y=>!y.finished||!b.some(x=>x.r===y.receipt&&x.d===y.digest)))throw Error('changed');
 await q("UPDATE rp_sync_v1 SET ok=unixepoch(),state='verified' WHERE id=1 AND attempt=?",epoch).run();
 }
};