import {previewHost} from './preview-erasure-gate.mjs';
const source='https://dwlphvkcmvuroljxcdnq.supabase.co';
export async function previewErasureHeaders(request,env){
 if(new URL(request.url).origin!=='https://'+previewHost||String(env.SUPABASE_URL||'').replace(/\/$/,'')!==source)throw Error('preview scope');
 const db=env.DB.withSession('first-primary');
 const row=await db.prepare("SELECT token,state,ok,attempt FROM rp_sync_v1 WHERE id=1").first();
 const now=Date.now();
 if(row?.state!=='verified'||typeof row.token!=='string'||!(/^[0-9a-f-]{72}$/).test(row.token)||
    !Number.isSafeInteger(row.ok)||!Number.isSafeInteger(row.attempt)||row.ok*1000>now||
    now-row.ok*1000>240000||row.attempt<1||row.attempt>row.ok*1000+999)throw Error('unverified checkpoint');
 return {'x-rp-proof':row.token};
}
