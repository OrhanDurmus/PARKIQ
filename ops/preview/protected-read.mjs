// Server-side only. Supply a live, session-bound authorization check on every request.
// The private object loader must never expose a reusable URL or a storage credential.
export async function protectedRead({verifySession,checkpoint,readPrivate,clock=Date.now}){
 const headers={'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Vary':'Authorization','X-Content-Type-Options':'nosniff'};
 const denied=(status=503)=>new Response(null,{status,headers});
 const fresh=s=>s?.state==='verified' && Number.isSafeInteger(s.ok)&&Number.isSafeInteger(s.attempt)
  && s.attempt>0 && s.ok*1000+999>=s.attempt && s.ok*1000<=clock() && clock()-s.ok*1000<=240000
  && Number.isSafeInteger(s.total) && s.total<=500 && s.pending===0 && s.matched>0 && s.matched===s.total;
 try{
 const first=await checkpoint();
 if(!fresh(first))return denied();
 const user=await verifySession();
 if(!user?.id || !user.sessionId)return denied(401);
 const stillAuthorized=async()=>{
  const last=await checkpoint(),again=await verifySession();
  return fresh(last)&&first.attempt===last.attempt&&again?.id===user.id&&again?.sessionId===user.sessionId;
 };
 const data=await readPrivate(user.id,stillAuthorized);
 if(!(data instanceof Uint8Array))return denied();
 if(!await stillAuthorized())return denied();
 return new Response(data,{headers});
 }catch{return denied()}
}

// Only for a quarantined recovery target. The expected count and exact
// receipt/digest set must come from an independent trusted checkpoint.
export function d1Check(db,expected){
 const entries=new Map(expected.map(x=>[x.receipt,x.digest]));
 if(!entries.size||entries.size>500||entries.size!==expected.length)throw Error('manifest');
 for(const [r,d] of entries)if(!/^[0-9a-f-]{36}$/.test(r)||!(d===null||/^[0-9a-f]{64}$/.test(d)))throw Error('manifest');
 return async()=>{
 const {results}=await db.prepare(`SELECT s.state,s.attempt,s.ok,l.receipt,l.digest,l.finished
 FROM rp_sync_v1 s CROSS JOIN rp_preview_erasure_log l WHERE s.id=1 LIMIT 501`).all();
 if(!results||entries.size!==results.length||new Set(results.map(r=>r.receipt)).size!==entries.size)return null;
 const {state,attempt,ok}=results[0];
 return {state,attempt,ok,total:results.length,pending:results.filter(r=>!r.finished).length,
 matched:results.filter(r=>entries.has(r.receipt)&&entries.get(r.receipt)===r.digest).length};
 };
}
