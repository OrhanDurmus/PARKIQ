import { previewRpcHeaders } from '../_lib/preview-erasure-headers.mjs';

// Community reports are short-lived observations, not verified legal parking permissions.
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const keyPrefix='community:street:';
const authenticatedUser=async(request,env)=>{const auth=request.headers.get('Authorization')||'';const match=/^Bearer (\S+)$/.exec(auth);if(!match)return null;const url=String(env.SUPABASE_URL||'').replace(/\/$/,'');const key=String(env.SUPABASE_ANON_KEY||'');if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!key)return null;try{const res=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+match[1]},signal:AbortSignal.timeout(6000)});if(!res.ok)return null;const user=await res.json();return typeof user.id==='string'&&user.id.length>0?user:null}catch{return null}};

const validCoord=(lat,lng)=>Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=35.5&&lat<=42.5&&lng>=25.5&&lng<=45.0;
const store=env=>env?.ISPARK_SNAPSHOTS;
const tokenValid=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
const tokenHash=async token=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))).map(b=>b.toString(16).padStart(2,'0')).join('');
// Atomic rolling account quota. Store only a hashed account identifier and time.
export async function reserveCommunityQuota(db,userId,now){
 const account=await tokenHash('community-quota:v1:'+userId);
 await db.prepare('DELETE FROM community_report_quota WHERE created_at<=?').bind(now-3600000).run();
 const result=await db.prepare('INSERT INTO community_report_quota (account_hash,created_at) SELECT ?,? WHERE (SELECT COUNT(*) FROM community_report_quota WHERE account_hash=? AND created_at>?)<5').bind(account,now,account,now-3600000).run();
 if(result.success!==true||!Number.isInteger(result.meta?.changes))throw Error('quota unavailable');
 return result.meta.changes===1;
}
export async function onRequestGet({request,env}){
 const kv=store(env);if(!kv?.list||!kv?.get)return json({ok:false,error:'not_configured'},503);
 try{
  const names=[];let cursor;
  for(let page=0;page<5;page++){
   const listed=await kv.list({prefix:keyPrefix,limit:1000,...(cursor?{cursor}:{})});
   for(const entry of listed.keys||[])names.push(entry);
   if(listed.list_complete||!listed.cursor||names.length>=5000)break;
   cursor=listed.cursor;
  }
  const valid=x=>x&&x.expiresAt>Date.now()&&validCoord(x.lat,x.lng);
  const legacy=names.filter(e=>!Number.isFinite(e.metadata?.createdAt));
  const ranked=names.filter(e=>Number.isFinite(e.metadata?.createdAt)).sort((a,b)=>b.metadata.createdAt-a.metadata.createdAt);
  const items=[];
  const read=async entries=>{for(let i=0;i<entries.length;i+=50){const batch=entries.slice(i,i+50);items.push(...(await Promise.all(batch.map(e=>kv.get(e.name,'json')))).filter(valid));}};
  await read(legacy);
  for(let i=0;i<ranked.length;i+=50){
   await read(ranked.slice(i,i+50));
   items.sort((a,b)=>b.createdAt-a.createdAt);
   if(items.length>=150&&(!ranked[i+50]||items[149].createdAt>ranked[i+50].metadata.createdAt))break;
  }
  items.sort((a,b)=>b.createdAt-a.createdAt);
  items.splice(150);
  const user=request.headers.get('Authorization')?await authenticatedUser(request,env):null;
  return json({ok:true,points:items.map(({ownerTokenHash,ownerId,...point})=>({...point,...(user&&ownerId===user.id?{isMine:true}:{})}))});
 }catch(e){return json({ok:false,error:'storage_unavailable'},503)}
}
export async function onRequestPost({request,env,context,data:requestData}){
 const kv=store(env);if(!kv?.put||!kv?.get)return json({ok:false,error:'not_configured'},503);
 const length=Number(request.headers.get('content-length')||0);if(length>2500)return json({ok:false,error:'too_large'},413);
 let data;try{const raw=await request.text();if(raw.length>2500)return json({ok:false,error:'too_large'},413);data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid body')}catch{return json({ok:false,error:'invalid_json'},400)}
 const lat=Number(data.lat),lng=Number(data.lng),note=String(data.note||'').trim(),address=String(data.address||'').trim(),ownerToken=data.ownerToken,displayName=String(data.displayName||'').trim();
 if(!tokenValid(ownerToken)||!validCoord(lat,lng)||note.length>160||address.length>200||displayName.length>32||/[<>\x00-\x1f\x7f]/.test(displayName)||!['space','no_space'].includes(data.type))return json({ok:false,error:'invalid_report'},400);
 const user=await authenticatedUser(request,env);if(!user)return json({ok:false,error:'login_required'},401);
 if(user.app_metadata?.rp_schedule_fixture==='rp8-v1')return json({ok:false,error:'scheduled_fixture'},403);
 if(await kv.get('community:user:blocked:'+user.id))return json({ok:false,error:'account_blocked'},403);
 try{const base=String(env.SUPABASE_URL||'').replace(/\/$/,'');const anon=String(env.SUPABASE_ANON_KEY||'');const auth=request.headers.get('Authorization');const status=await fetch(base+'/rest/v1/rpc/rotapark_member_blocked',{method:'POST',headers:{apikey:anon,Authorization:auth,'Content-Type':'application/json',...await previewRpcHeaders(request,env,{data:requestData})},body:'{}',signal:AbortSignal.timeout(6000)});if(!status.ok)return json({ok:false,error:'account_status_unavailable'},503);if(await status.json()===true)return json({ok:false,error:'account_blocked'},403)}catch{return json({ok:false,error:'account_status_unavailable'},503)}
 const ip=request.headers.get('CF-Connecting-IP')||'unknown';
 // Short cooldown plus hourly quota. KV is eventually consistent; these are soft abuse limits.
 const ipKey='community:rate:'+ip, hourKey='community:hour:'+ip;
 const userHourKey='community:hour:user:'+user.id;
 try{
  if(await kv.get(ipKey))return json({ok:false,error:'rate_limited',retryAfterSeconds:120},429);
  const hourly=Number(await kv.get(hourKey)||0);
  const userHourly=Number(await kv.get(userHourKey)||0);
  if(hourly>=5||userHourly>=5)return json({ok:false,error:'hourly_limit'},429);
  if(!env.DB?.prepare)return json({ok:false,error:'quota_unavailable'},503);
  if(!await reserveCommunityQuota(env.DB,user.id,Date.now()))return json({ok:false,error:'hourly_limit'},429);
  const id=crypto.randomUUID(),now=Date.now();
  const point={id,lat:Math.round(lat*1e5)/1e5,lng:Math.round(lng*1e5)/1e5,type:data.type,note,address,displayName:displayName||'ROTAPARK kullanıcısı',verifiedAccount:true,createdAt:now,expiresAt:now+2*60*60*1000};
  const stored={...point,ownerId:user.id,ownerTokenHash:await tokenHash(ownerToken)};
  // Exclude the reporting device from its own nearby push notification.
  const ownPushEndpoint=typeof data.ownPushEndpoint==='string'?data.ownPushEndpoint:'';
  const ownPushEndpointHash=ownPushEndpoint&&ownPushEndpoint.length<2048&&/^https:\/\//i.test(ownPushEndpoint)?await tokenHash(ownPushEndpoint):null;
  await kv.put(keyPrefix+id,JSON.stringify(stored),{expirationTtl:7200,metadata:{createdAt:now}});
  await kv.put('community:user:history:'+user.id+':'+id,JSON.stringify({id,createdAt:now,address:point.address,type:point.type,lat:point.lat,lng:point.lng,status:'active'}),{expirationTtl:60*60*24*90});
  await kv.put('community:user:seen:'+user.id,JSON.stringify({id:user.id,email:String(user.email||''),displayName:point.displayName,lastReportAt:now}),{expirationTtl:60*60*24*90});
  await kv.put(ipKey,id,{expirationTtl:120});
  await kv.put(hourKey,String(hourly+1),{expirationTtl:3600});
  await kv.put(userHourKey,String(userHourly+1),{expirationTtl:3600});
  if(point.type==='space'&&env.NEARBY_PUSH_QUEUE?.send){
   // One lightweight enqueue per report. Queue consumer fans out with paginated D1 queries.
   try{
    await env.NEARBY_PUSH_QUEUE.send({kind:'nearby-report',reportId:id,latitude:point.lat,longitude:point.lng,createdAt:now,excludedEndpointHash:ownPushEndpointHash,ownerId:user.id});
   }catch(e){console.error('nearby_push_enqueue_failed',String(e?.message||e))}
  }
  return json({ok:true,point},201);
 }catch{return json({ok:false,error:'storage_unavailable'},503)}
}

export async function onRequestDelete({request,env}){
 const kv=store(env);if(!kv?.get||!kv?.delete)return json({ok:false,error:'not_configured'},503);
 let data;try{const raw=await request.text();if(raw.length>500)return json({ok:false,error:'too_large'},413);data=JSON.parse(raw)}catch{return json({ok:false,error:'invalid_json'},400)}
 const id=String(data?.id||''),ownerToken=data?.ownerToken;
 if(!/^[0-9a-f-]{36}$/i.test(id))return json({ok:false,error:'invalid_request'},400);
 try{const point=await kv.get(keyPrefix+id,'json');if(!point)return json({ok:false,error:'not_found'},404);
  const user=await authenticatedUser(request,env);
  if(user?.app_metadata?.rp_schedule_fixture==='rp8-v1')return json({ok:false,error:'scheduled_fixture'},403);
  const accountOwner=!!(point.ownerId&&user?.id===point.ownerId);
  const legacyOwner=!point.ownerId&&tokenValid(ownerToken)&&point.ownerTokenHash===await tokenHash(ownerToken);
  if(!accountOwner&&!legacyOwner)return json({ok:false,error:'forbidden'},403);
  if(point.ownerId){try{const historyKey='community:user:history:'+point.ownerId+':'+id;const history=await kv.get(historyKey,'json');if(history)await kv.put(historyKey,JSON.stringify({...history,status:'owner_deleted',deletedAt:Date.now()}),{expirationTtl:60*60*24*90})}catch(e){console.error('community_delete_history_update_failed',String(e?.message||e))}}
  await kv.delete(keyPrefix+id);
  // Let the verified report owner correct a mistake without waiting for the short cooldown.
  // The hourly quota remains in place to prevent repeated delete-and-repost spam.
  const ip=request.headers.get('CF-Connecting-IP')||'unknown',ipKey='community:rate:'+ip;
  if(await kv.get(ipKey)===id)await kv.delete(ipKey);
  return json({ok:true});
 }catch{return json({ok:false,error:'storage_unavailable'},503)}
}
