import {recoverFlash} from '../../_lib/flash-recovery.mjs';
import {bridge,preview} from '../../_lib/shield389.mjs';
import {verifiedAdmin} from '../../_lib/admin-access.mjs';
import {checkStaffPermission} from '../../_lib/staff-permissions.mjs';
import {key,historyPrefix,json} from '../../_lib/flash-message.mjs';
const id='c8653724-56b9-4a84-8a3f-7cc91cc29842',prefix='qa389-recovery:'+id+':';
const hk=historyPrefix+id;
export async function onRequestPost({request,env}){
 if(new URL(request.url).hostname!==preview||env.SUPABASE_URL?.replace(/\/$/,'')!=='https://dwlphvkcmvuroljxcdnq.supabase.co')return json({},403);
 const user=await verifiedAdmin(request,env);
 if(!user||user.userId!==(await checkStaffPermission(request,env,'announcements.publish')).userId)return json({},403);
 const real=env.ISPARK_SNAPSHOTS,send=bridge(env,'flash'),trace=[];
 const get=(k,type)=>real.get(prefix+k,type);
 const count=async()=> (await real.list({prefix})).keys.length;
 const action=new URL(request.url).searchParams.get('action');
 if(action==='clean'){
   await Promise.all([key,hk].map(k=>real.delete(prefix+k)));
   return json({left:await count(),absent:!(await get(key))&&!(await get(hk))});
 }
 if(action!=='run')return json({},400);
 let fault=0;
 const kv={get,put:async(k,v)=>{
   if(k!==key&&k!==hk)throw Error();
   if(k===key&&fault===0){
     if(await get(hk)&&!await get(key))trace.push('history-only');
     fault++;throw Error('offline');
   }
   await real.put(prefix+k,v,{expirationTtl:900});
   if(k===key&&fault===1){
     await real.put(prefix+hk,JSON.stringify({id,message:'interrupted'}),{expirationTtl:900});
     if((await get(hk))!==(await get(key)))trace.push('diverged');
     fault++;throw Error('lost reply');
   }
 }};
 const options={kv,actor:user.userId,id,namespace:prefix,body:{message:prefix,durationHours:1},
   send:async(p,o)=>{
    try{const r=await send(p,o);trace.push(p+':'+r.state);return r}
    catch(e){trace.push(p+':'+(/^bridge_[0-9]+/.test(e.message)?e.message:'offline'));throw e}
   },attempts:4};
 const r=await recoverFlash(options);
 const replay=r.code===200?await recoverFlash(options):null;
 const active=await get(key,'json'),history=await get(hk,'json');
 return json({id,trace,code:r.code,recovered:r.recovered,replay:replay?.replayed,keys:await count(),
   matched:active?.id===id&&history?.message===prefix&&JSON.stringify(active)===JSON.stringify(history)});
}
