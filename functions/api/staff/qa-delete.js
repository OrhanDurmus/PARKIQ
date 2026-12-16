import {verifiedAdmin} from '../../_lib/admin-access.mjs';
import {base,host,call,reply,onRequestPost as erase} from '../account-deletion.js';
export async function onRequestPost({request,env}){
 const url=new URL(request.url);
 if(url.hostname!==host||env.SUPABASE_URL?.replace(/\/$/,'')!==base||!await verifiedAdmin(request,env))return reply({error:'founder_required'},403);
 let step='create',id,keys=[];
 try{
 const password=crypto.randomUUID()+crypto.randomUUID();
 const user=await call(env,'/auth/v1/admin/users',{email:'qa-delete-'+crypto.randomUUID()+'@example.invalid',password,email_confirm:true,app_metadata:{rp_fixture:'delete-preview-v1'}});
 id=user.id;
 step='setup';
 const email='qa-delete-'+id+'@example.invalid';
 await call(env,'/auth/v1/admin/users/'+id,{email,email_confirm:true},null,'PUT');
 step='login';
 const {access_token}=await call(env,'/auth/v1/token?grant_type=password',{email,password});
 const send=body=>erase({env,request:new Request(url.origin+'/api/account-deletion',{method:'POST',headers:{Origin:url.origin,Authorization:'Bearer '+access_token},body:JSON.stringify(body)})});
 const confirm='HESABIMI SİL';
 if((await send({confirm,id})).status!==400)throw Error();
 step='form';
 const rpc=name=>call(env,'/rest/v1/rpc/rotapark_'+name,{},access_token);
 const first=await rpc('request_account_deletion'),second=await rpc('request_account_deletion'),record=await rpc('deletion_status');
 if(!first||first!==second||record.ticket!==first||record.status!=='pending')throw Error();
 step='seed';
 const point=crypto.randomUUID();
 keys=['community:user:history:'+id+':'+point,'community:street:'+point,'community:user:seen:'+id];
 const kv=env.ISPARK_SNAPSHOTS;
 for(const k of keys)await kv.put(k,JSON.stringify({ownerId:id}),{expirationTtl:300});
 await new Promise(r=>setTimeout(r,1600));
 step='delete';
 let response=await send({confirm});if(response.status===503){await new Promise(r=>setTimeout(r,3000));response=await send({confirm})}
 if(response.status!==200)throw Error(String(response.status));
 step='verify';
 const absent=(await Promise.all(keys.map(k=>kv.get(k)))).every(x=>x===null);
 const replay=await send({confirm});
 return reply({id,tracked:true,deduplicated:true,absent,replay:replay.status,deleted:true});
 }catch(e){return reply({step,id,status:/^\d+$/.test(e.message)?e.message:'failed'},503)}
}