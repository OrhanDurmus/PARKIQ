const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequestPost({request,env}){
 if(!env.DB||!request.headers.get('CF-Connecting-IP'))return json({ok:false,error:'preflight_unavailable'},503);
 let email;try{const reader=request.body?.getReader();if(!reader)return json({ok:false,error:'invalid_request'},400);let bytes=0,raw='';const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>2048){await reader.cancel();return json({ok:false,error:'invalid_request'},413)}raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode();const body=JSON.parse(raw);email=String(body.email||'').trim().toLowerCase()}catch{return json({ok:false,error:'invalid_request'},400)}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return json({ok:false,error:'invalid_email'},400);
 const url=String(env.SUPABASE_URL||'').replace(/\/$/,'');
 const service=String(env.SUPABASE_SERVICE_ROLE_KEY||'');
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!service)return json({ok:false,error:'preflight_unavailable'},503);
 try{
  const now=Date.now(),ip=request.headers.get('CF-Connecting-IP');
  const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(service+'|otp|'+value))),b=>b.toString(16).padStart(2,'0')).join('');
  const [ipHash,emailHash]=await Promise.all([hash('ip:'+ip),hash('email:'+email)]);
  await env.DB.prepare('DELETE FROM otp_preflight_quota WHERE created_at <= ?').bind(now-3600000).run();
  const quota=await env.DB.prepare('INSERT INTO otp_preflight_quota (ip_hash,email_hash,created_at) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM otp_preflight_quota WHERE ip_hash=? AND created_at>?)<20 AND (SELECT COUNT(*) FROM otp_preflight_quota WHERE email_hash=? AND created_at>?)<5').bind(ipHash,emailHash,now,ipHash,now-3600000,emailHash,now-3600000).run();
  if(quota?.meta?.changes===0)return json({ok:false,error:'rate_limited'},429);
  if(quota?.meta?.changes!==1)return json({ok:false,error:'preflight_unavailable'},503);
  const r=await fetch(url+'/rest/v1/rpc/rotapark_email_is_blocked',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({lookup_email:email}),signal:AbortSignal.timeout(6000)});
  if(!r.ok)return json({ok:false,error:'preflight_unavailable'},503);
  const blocked=await r.json();if(typeof blocked!=='boolean')return json({ok:false,error:'preflight_unavailable'},503);
  if(blocked&&env.ISPARK_SNAPSHOTS){const ticket=crypto.randomUUID()+crypto.randomUUID();await env.ISPARK_SNAPSHOTS.put('support:ticket:'+ticket,JSON.stringify({email,createdAt:Date.now()}),{expirationTtl:600});return json({ok:true,blocked,supportTicket:ticket})}return json({ok:true,blocked});
 }catch{return json({ok:false,error:'preflight_unavailable'},503)}
}
