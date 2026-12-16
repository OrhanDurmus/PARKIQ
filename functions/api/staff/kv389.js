import {authority} from '../../_lib/shield389.mjs';
import {publishFlashMessage,key,historyPrefix,json} from '../../_lib/flash-message.mjs';
import {checkStaffPermission} from '../../_lib/staff-permissions.mjs';

export async function onRequestPost({request,env}){
 const actor=await authority(request,env);
 if(!actor) return json({error:'denied'},403);
 const grant=await checkStaffPermission(request,env,'announcements.publish');
 if(!grant.ok||grant.userId!==actor) return json({error:'denied'},403);
 const kv=env.ISPARK_SNAPSHOTS;
 if(!kv) return json({error:'missing_binding'},503);
 const prefix='qa389:'+crypto.randomUUID()+':';
 const written=new Set();
 const isolated={
   get:(k,type)=>kv.get(prefix+k,type),
   put:(k,value)=>{
     if(k!==key&&!k.startsWith(historyPrefix)) throw Error();
     written.add(prefix+k);
     return kv.put(prefix+k,value,{expirationTtl:600});
   }
 };
 let matched=false,clean=false;
 try{
   const r=await publishFlashMessage(new Request(request.url,{method:'POST',
     body:JSON.stringify({message:prefix,type:'info',durationHours:1})}),{ISPARK_SNAPSHOTS:isolated});
   const {message}=await r.json();
   const [active,history]=await Promise.all([isolated.get(key),isolated.get(historyPrefix+message.id)]);
   matched=written.size===2&&active===JSON.stringify(message)&&active===history;
 }catch{matched=false}
 try{
   await Promise.all([...written].map(k=>kv.delete(k)));
   clean=(await Promise.all([...written].map(k=>kv.get(k)))).every(v=>v===null)
     && (await kv.list({prefix})).keys.length===0;
 }catch{clean=false}
 return json({prefix,keys:written.size,matched,clean},matched&&clean?200:503);
}
