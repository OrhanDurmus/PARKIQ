// Preview only. A pending entry is a quarantine flag, never a completed proof.
export async function reserveErasure(db,uid,receipt){
 if(!db || !/^[a-f0-9-]{36}$/.test(receipt))throw Error('missing receipt');
 const raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid));
 const digest=Array.from(new Uint8Array(raw),x=>x.toString(16).padStart(2,'0')).join('');
 const row=await db.prepare(`INSERT INTO rp_preview_erasure_log(receipt,digest) VALUES(?,?)
 ON CONFLICT(receipt) DO UPDATE SET receipt=excluded.receipt
 WHERE digest=excluded.digest AND finished IS NULL RETURNING digest`).bind(receipt,digest).first();
 if(row?.digest!==digest)throw Error('unverified reservation');
 return async ()=>{
 const proof=await db.prepare(`UPDATE rp_preview_erasure_log SET finished=coalesce(finished,unixepoch())
 WHERE receipt=? AND digest=? RETURNING finished`).bind(receipt,digest).first();
 if(!proof?.finished)throw Error('pending reconciliation');
 };
}

export async function reconcilePending(db,check){
 const {results}=await db.prepare('SELECT receipt,digest FROM rp_preview_erasure_log WHERE finished IS NULL ORDER BY started LIMIT 25').all();
 for(const {receipt,digest} of results){
 const state=await check({ticket:receipt,fingerprint:digest});
 if(state==='verified'){
 const row=await db.prepare('UPDATE rp_preview_erasure_log SET finished=coalesce(finished,unixepoch()) WHERE receipt=? AND digest=? RETURNING finished').bind(receipt,digest).first();
 if(!row?.finished)throw Error('lost reservation');
 }else if(state!=='present')throw Error('unresolved reservation');
 }
 await db.prepare('UPDATE rp_preview_erasure_log SET digest=NULL WHERE digest IS NOT NULL AND finished<=unixepoch()-2592000').run();
}
