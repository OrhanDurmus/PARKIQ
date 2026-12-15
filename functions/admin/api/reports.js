import { verifiedAdmin } from '../../_lib/admin-access.mjs';
// Protected by Cloudflare Access application covering /admin/*.
// Read-only endpoint; never return ownership hashes or moderation secrets.
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequestGet({env,request}){
  if(!await verifiedAdmin(request,env))return json({ok:false,error:'admin_authorization_required'},403);
  const kv=env?.ISPARK_SNAPSHOTS;
  if(!kv?.list||!kv?.get)return json({ok:false,error:'not_configured'},503);
  try{
    let cursor,keys=[],pages=0;
    do{
      const batch=await kv.list({prefix:'community:street:',limit:200,...(cursor?{cursor}:{})});
      keys.push(...batch.keys.map(k=>k.name));cursor=batch.list_complete?undefined:batch.cursor;pages++;
    }while(cursor&&pages<5);
    const now=Date.now();
    const history=new URL(request.url).searchParams.get('view')==='history';
    if(history){const audit=await kv.list({prefix:'community:audit:deleted:',limit:100});const events=(await Promise.all(audit.keys.map(k=>kv.get(k.name,'json')))).filter(Boolean).sort((a,b)=>b.deletedAt-a.deletedAt);return json({ok:true,events,partial:!audit.list_complete,checkedAt:now});}
    const items=(await Promise.all(keys.map(k=>kv.get(k,'json'))))
      .filter(x=>x&&x.expiresAt>now&&Number.isFinite(x.lat)&&Number.isFinite(x.lng))
      .sort((a,b)=>b.createdAt-a.createdAt).slice(0,200)
      .map(({id,type,lat,lng,address,note,displayName,createdAt})=>({id,type,lat,lng,address,note,displayName,createdAt}));
    return json({ok:true,points:items,partial:!!cursor,checkedAt:now});
  }catch{return json({ok:false,error:'storage_unavailable'},503)}
}
// Moderation requires a cryptographically verified Cloudflare Access identity,
// not merely a client-supplied email or an unverified request header.

export async function onRequestDelete({request,env}){
 const actor=await verifiedAdmin(request,env);
 if(!actor)return json({ok:false,error:'admin_authorization_required'},403);
 const kv=env?.ISPARK_SNAPSHOTS;if(!kv?.get||!kv?.put||!kv?.delete)return json({ok:false,error:'not_configured'},503);
 let data;try{const raw=await request.text();if(raw.length>300)return json({ok:false,error:'too_large'},413);data=JSON.parse(raw)}catch{return json({ok:false,error:'invalid_json'},400)}
 const id=String(data?.id||'');if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return json({ok:false,error:'invalid_id'},400);
 try{
  const key='community:street:'+id;const record=await kv.get(key,'json');
  if(!record)return json({ok:false,error:'not_found'},404);
  const deletedAt=Date.now();
  const allowedReasons=['wrong_location','duplicate','misleading','inappropriate','admin_removed'];
  const reason=allowedReasons.includes(data.reason)?data.reason:'admin_removed';
  const event={id,actorUserId:actor.userId,deletedAt,createdAt:record.createdAt||null,type:record.type||null,address:String(record.address||'').slice(0,240),lat:Number.isFinite(record.lat)?record.lat:null,lng:Number.isFinite(record.lng)?record.lng:null,displayName:String(record.displayName||'Misafir').slice(0,80),identityVerified:false,reason};
  await kv.put('community:audit:deleted:'+String(deletedAt)+':'+id,JSON.stringify(event),{expirationTtl:60*60*24*90});
  if(record.ownerId){const historyKey='community:user:history:'+record.ownerId+':'+id;const history=await kv.get(historyKey,'json');if(history)await kv.put(historyKey,JSON.stringify({...history,status:'admin_deleted',deletedAt,reason}),{expirationTtl:60*60*24*90});}
  await kv.delete(key);
  return json({ok:true,id});
 }catch{return json({ok:false,error:'storage_unavailable'},503)}
}
