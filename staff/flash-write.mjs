import {staffFetch} from './session.mjs';
const admin='/admin/api/flash-message',staff='/api/staff/tasks?task=announce';
const storage=identity=>'rp389:flash:'+identity.user.id;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let active;
export async function sendFlash(identity,url,options){
 if(active)throw Error('Duyuru işlemi sürüyor.');
 const slot=storage(identity);
 const old=JSON.parse(sessionStorage.getItem(slot));
 const {method,body}=options;
 if(old&&(old.url!==url||old.method!==method||old.body!==body))
   throw Error('Bekleyen duyuru doğrulanmadan yeni işlem başlatılamaz.');
 const op=old||{id:crypto.randomUUID(),url,method,body,created:Date.now()};
 sessionStorage.setItem(slot,JSON.stringify(op));
 active=true;
 try{
   for(const ms of [0,1800,5500,15000,26000]){
     if(ms)await delay(ms);
     let res;
     try{
       res=await staffFetch(identity,url,{method,body,headers:{
         'Content-Type':'application/json','Idempotency-Key':op.id
       },signal:AbortSignal.timeout(25000)});
     }catch{continue}
     if(res.status>=500)continue;
     if(res.ok){
       const data=await res.clone().json();
       if(!data.ok||data.operationId!==op.id)continue;
     }
     if(res.ok||[400,409].includes(res.status))sessionStorage.removeItem(slot);
     return res;
   }
   throw Error('Duyuru sonucu belirsiz. Bağlantı döndüğünde aynı işlem doğrulanacak.');
 }finally{active=false}
}
export function watchFlash(identity,url,notify){
 async function resume(){
   if(active)return;
   const op=JSON.parse(sessionStorage.getItem(storage(identity)));
   if(![admin,staff].includes(url))return;
   if(!op||op.url!==url||Date.now()-op.created>3600000){
     try{
       const r=await staffFetch(identity,url,{method:'POST',headers:{'Content-Type':'application/json','X-Flash-Resume':'1'},body:'{}',signal:AbortSignal.timeout(25000)});
       const data=await r.json();
       if(data.idle){
         if(op&&Date.now()-op.created>3600000)sessionStorage.removeItem(storage(identity));
         return;
       }
       if(r.ok&&data.ok){
         if(op?.id===data.operationId)sessionStorage.removeItem(storage(identity));
         notify('Yarım kalan duyuru işlemi doğrulandı.');
       }else if(r.status===503)notify('Duyuru doğrulaması bekliyor.');
     }catch{}
     return;
   }
   if(!['POST','DELETE'].includes(op.method))return;

   try{
     const r=await sendFlash(identity,url,op);
     notify(r.ok?'Bekleyen duyuru işlemi doğrulandı.':'Bekleyen duyuru doğrulanamadı.');
   }catch(e){notify(e.message)}
 }
 window.addEventListener('online',resume);
 void resume();
}
