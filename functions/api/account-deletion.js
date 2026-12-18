import {previewErasureHeaders} from '../_lib/preview-erasure-headers.mjs';
import {eraseCommunityFixture} from '../_lib/erase-community-fixture.mjs';
import {reserveErasure,reconcilePending} from '../_lib/erasure-log.mjs';
export const base='https://dwlphvkcmvuroljxcdnq.supabase.co';
export const host='staging-rotapark-unified.rotapark-staging.pages.dev';
export const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function call(env,path,body,token,method,extra={}){
 const key=token?env.SUPABASE_ANON_KEY:env.SUPABASE_SERVICE_ROLE_KEY;
 const headers={apikey:key,'Content-Type':'application/json',...extra};
 if(token||!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+(token||key);
 const r=await fetch(base+path,{headers,method:method||(body?'POST':'GET'),body:body?JSON.stringify(body):undefined,redirect:'manual',signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error(String(r.status));
 return r.json();
}
export async function onRequestPost({request,env,data}){
 const url=new URL(request.url);
 if(url.hostname!==host||env.SUPABASE_URL?.replace(/\/$/,'')!==base||request.headers.get('Origin')!==url.origin)return reply({},403);
 const token=/^Bearer (\S+)$/.exec(request.headers.get('Authorization')||'')?.[1];
 if(!token)return reply({},401);
 try{
 const input=await request.json();
 if(input?.confirm!=='HESABIMI SİL'||Object.keys(input).length!==1)return reply({},400);
 const user=await call(env,'/auth/v1/user',null,token);
 const uid=user.id;
 if(!uid||user.email!=='qa-delete-'+uid+'@example.invalid'||user.app_metadata?.rp_fixture!=='delete-preview-v1'||user.app_metadata?.rp_schedule_fixture==='rp8-v1')return reply({error:'preview_only'},403);
 const ticket=await call(env,'/rest/v1/rpc/rotapark_request_account_deletion',{},token,undefined,await previewErasureHeaders(request,env,data));
 if(!ticket)throw Error();
 await reconcilePending(env.DB,args=>call(env,'/rest/v1/rpc/rp_preview_erasure_state',args));
 await eraseCommunityFixture(env.ISPARK_SNAPSHOTS,uid);
 if(await call(env,'/rest/v1/rpc/rotapark_confirm_kv_erasure',{subject:uid,ticket})!==true)throw Error('no proof');
 const complete=await reserveErasure(env.DB,uid,ticket);
 const ok=await call(env,'/rest/v1/rpc/rotapark_finish_account_deletion',{subject:uid,ticket});
 if(ok===true)await complete();
 return reply({ok:ok===true},ok===true?200:503);
 }catch(e){return reply({ok:false},['401','403'].includes(e.message)?403:503)}
}
