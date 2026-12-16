import {uuid,preview,bridge} from './shield389.mjs';
import {key,historyPrefix,json} from './flash-message.mjs';
import {checkStaffPermission} from './staff-permissions.mjs';

const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
 ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const same=(a,b)=>canonical(a)===canonical(b);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const historyTTL=90*86400;
function normalize(body,remove){
 if(remove)return {remove:true};
 const message=typeof body?.message==='string'?body.message.trim():'';
 const type=body?.type??'info',duration=Number(body?.durationHours),edit=body?.editId??null;
 if(!message||message.length>400||!['info','warning','urgent'].includes(type)||
   ![1,6,24,72].includes(duration)||(edit!==null&&(typeof edit!=='string'||!uuid.test(edit))))return null;
 return {message,type,duration,edit};
}

// The current item is the publication point. Archive the old item only after switching.
async function converge(kv,plan,guard){
 const {previous,item,at,reason}=plan;
 const read=k=>kv.get(k,'json');
 const write=async(k,v,ttl)=>{
   guard();
   if(v===null)await kv.delete(k);
   else await kv.put(k,JSON.stringify(v),{expirationTtl:ttl});
 };
 const current=await read(key);
 if(current && current.id!==previous?.id && current.id!==item?.id) throw Error('newer current');
 if(item && !same(await read(historyPrefix+item.id),item))
   await write(historyPrefix+item.id,item,historyTTL);
 // KV has a minimum TTL. Readers also enforce absolute expiresAt.
 const active=item&&item.expiresAt>Date.now()?item:null;
 if(!same(current,active))
   await write(key,active,active?Math.max(60,Math.ceil((active.expiresAt-Date.now())/1000)):60);
 const retired=previous?{...previous,removedAt:at,removalReason:reason}:null;
 if(retired&&!same(await read(historyPrefix+previous.id),retired))
   await write(historyPrefix+previous.id,retired,historyTTL);
 if(!same(await read(key),active)||
   (item&&!same(await read(historyPrefix+item.id),item))||
   (previous&&!same(await read(historyPrefix+previous.id),retired))) throw Error('KV verification');
}

export async function recoverFlash({kv,send,actor,id,body,remove=false,namespace='',pause=sleep,attempts=3}){
 const intent=normalize(body,remove);
 if(!actor)return {code:403};
 if(!intent||typeof id!=='string'||!uuid.test(id))return {code:400};
 const operation=remove?'announce-remove':'announce-publish';
 const bytes=new TextEncoder().encode(canonical([actor,namespace,operation,intent]));
 const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 const lease=crypto.randomUUID();
 const call=(phase,payload=null)=>send(phase,{actor,operation_id:id,fingerprint,operation,lease,payload});
 for(let i=0;i<attempts;i++){
   if(i)await pause(1100*2**(i-1));
   let owned=false;
   const start=Date.now();
   try{
     const a=await call('claim',{...intent,scope:namespace?'isolated':'preview'});
     if(a.state==='completed'&&a.status===200)return {code:200,replayed:true};
     if(['conflict','cancelled','busy'].includes(a.state))return {code:409};
     if(a.state!=='claimed')throw Error('no lease');
     owned=true;
     let plan=a.plan;
     if(!plan){
       const previous=await kv.get(key,'json');
       if(intent.edit&&(intent.edit!==previous?.id||previous.expiresAt<=Date.now())){
         await call('cancel');return {code:409};
       }
       const at=a.started;
       if(!Number.isSafeInteger(at))throw Error('bad timestamp');
       const item=remove?null:{id,message:intent.message,type:intent.type,createdAt:at,
         expiresAt:at+intent.duration*3600000,...(intent.edit?{editedFrom:intent.edit}:{})};
       plan={previous,item,at,reason:remove?'admin_removed':intent.edit?'edited':'replaced'};
       if((await call('plan',plan)).state!=='saved')throw Error('no plan');
     }
     await converge(kv,plan,()=>{if(Date.now()-start>30000)throw Error('expired lease')});
     const end=await call('finish');
     if(end.state==='completed'&&end.status===200)return {code:200,message:plan.item,recovered:a.prior==='uncertain'};
     throw Error('no outcome');
   }catch{
     if(owned)try{await call('uncertain')}catch{}
   }
 }
 return {code:503};
}

export function resumeArgs(saved){
 const intent=saved.intent;
 if(saved.state!=='pending'||intent?.scope!=='preview'||!uuid.test(saved.id))throw Error('invalid snapshot');
 return {id:saved.id,remove:intent.remove===true,body:{message:intent.message,type:intent.type,
   durationHours:intent.duration,editId:intent.edit}};
}

export async function flashWrite(context){
 const {request,env}=context;
 if(new URL(request.url).hostname!==preview||env.SUPABASE_URL?.replace(/\/$/,'')!=='https://dwlphvkcmvuroljxcdnq.supabase.co')
   return json({ok:false,error:'preview_required'},403);
 const grant=await checkStaffPermission(request,env,'announcements.publish');
 if(!grant.ok)return json({ok:false,error:grant.error},grant.status);
 let remove=request.method==='DELETE';
 let body;
 try{body=remove?{}:await request.json()}catch{return json({ok:false},400)}
 let id=request.headers.get('Idempotency-Key');
 if(request.headers.get('X-Flash-Resume')==='1'){
   const saved=await bridge(env,'resume')('lookup',{actor:grant.userId});
   if(saved.state==='idle')return json({ok:true,idle:true});
   ({id,body,remove}=resumeArgs(saved));
 }
 if(!env.ISPARK_SNAPSHOTS)return json({ok:false},503);
 const args={kv:env.ISPARK_SNAPSHOTS,send:bridge(env,'flash'),actor:grant.userId,id,body,remove};
 const result=await recoverFlash(args);
 if(result.code===503&&context.waitUntil){
   context.waitUntil(sleep(4500).then(()=>recoverFlash(args)).catch(()=>{}));
 }
 return json({ok:result.code===200,operationId:id,...result,
   ...(result.code===503?{error:'Duyuru henüz doğrulanamadı.'}:{})},result.code);
}
