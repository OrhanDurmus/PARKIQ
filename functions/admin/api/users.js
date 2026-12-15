import { verifiedAdmin } from '../../_lib/admin-access.mjs';
// Cloudflare Access signed JWT required for all account moderation actions.
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});


const validId=id=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export async function onRequestGet({request,env}){
 if(!await verifiedAdmin(request,env))return json({ok:false,error:'admin_authorization_required'},403);
 const kv=env?.ISPARK_SNAPSHOTS;if(!kv?.list||!kv?.get)return json({ok:false,error:'not_configured'},503);
 try{
  let cursor,keys=[],pages=0;
  do{const page=await kv.list({prefix:'community:user:seen:',limit:200,...(cursor?{cursor}:{})});keys.push(...page.keys.map(x=>x.name));cursor=page.list_complete?undefined:page.cursor;pages++}while(cursor&&pages<5);
  const users=(await Promise.all(keys.map(k=>kv.get(k,'json')))).filter(u=>u&&validId(u.id));
  const enriched=await Promise.all(users.map(async u=>({id:u.id,email:u.email,displayName:u.displayName,lastReportAt:u.lastReportAt,blocked:!!(await kv.get('community:user:blocked:'+u.id))})));
  enriched.sort((a,b)=>b.lastReportAt-a.lastReportAt);
  const userId=new URL(request.url).searchParams.get('id');
  if(userId){if(!validId(userId))return json({ok:false,error:'invalid_id'},400);const user=enriched.find(u=>u.id===userId);if(!user)return json({ok:false,error:'unknown_user'},404);
   const batch=await kv.list({prefix:'community:user:history:'+userId+':',limit:200});
   const history=(await Promise.all(batch.keys.map(k=>kv.get(k.name,'json')))).filter(Boolean).sort((a,b)=>b.createdAt-a.createdAt);
   const counts={total:history.length,active:history.filter(x=>x.status==='active').length,ownerDeleted:history.filter(x=>x.status==='owner_deleted').length,adminDeleted:history.filter(x=>x.status==='admin_deleted').length};
   return json({ok:true,user,history,counts,partial:!batch.list_complete,trackingSince:'2026-11-10'});
  }
  return json({ok:true,users:enriched,partial:!!cursor});
 }catch{return json({ok:false,error:'storage_unavailable'},503)}
}
export async function onRequestPost({request,env}){
 const actor=await verifiedAdmin(request,env);
 if(!actor)return json({ok:false,error:'admin_authorization_required'},403);
 const kv=env?.ISPARK_SNAPSHOTS;if(!kv?.put||!kv?.delete||!kv?.get)return json({ok:false,error:'not_configured'},503);
 let data;try{const raw=await request.text();if(raw.length>500)return json({ok:false,error:'too_large'},413);data=JSON.parse(raw)}catch{return json({ok:false,error:'invalid_json'},400)}
 const id=String(data?.id||''),action=data?.action;
 if(!validId(id)||id===actor.userId||!['block','unblock'].includes(action))return json({ok:false,error:'invalid_request'},400);
 try{
  const known=await kv.get('community:user:seen:'+id);if(!known)return json({ok:false,error:'unknown_user'},404);
  if(action==='block')await kv.put('community:user:blocked:'+id,JSON.stringify({blockedAt:Date.now()}));
  else await kv.delete('community:user:blocked:'+id);
  await kv.put('community:audit:user:'+Date.now()+':'+crypto.randomUUID(),JSON.stringify({id,actorUserId:actor.userId,action,at:Date.now()}),{expirationTtl:60*60*24*90});
  return json({ok:true,id,blocked:action==='block'});
 }catch{return json({ok:false,error:'storage_unavailable'},503)}
}
