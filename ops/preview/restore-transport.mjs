// Private keys and object loading stay on the server. Never return storage URLs.
import {protectedRead} from './protected-read.mjs';
const enc=new TextEncoder();
function context(owner,path,epoch){
 if(![owner,path,epoch].every(x=>typeof x==='string'&&x.length))throw Error('scope');
 return enc.encode(JSON.stringify(['rp-restore-v1',owner,path,epoch]));
}
export async function seal(key,bytes,{owner,path,epoch}){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context(owner,path,epoch)},key,bytes);
 const blob=new Uint8Array(12+cipher.byteLength);
 blob.set(iv);blob.set(new Uint8Array(cipher),12);
 return blob;
}
export function readSealed({key,load,path,epoch,...checks}){
 return protectedRead({...checks,readPrivate:async (owner,stillAuthorized)=>{
 const blob=await load(owner,path,epoch);
 if(!(blob instanceof Uint8Array)||blob.length<28)throw Error('invalid');
 if(!await stillAuthorized())throw Error('authorization changed');
 return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.slice(0,12),additionalData:context(owner,path,epoch)},await key(owner,epoch),blob.slice(12)));
 }});
}
// Send no personal data over subscriptions. Only an invalidation hint is allowed.
export async function notifyEpoch({current,send}){
 const s=await current();
 if(s?.open!==true||!s.topic||typeof s.topic!=='string')return false;
 await send(s.topic,{refresh:true});return true;
}

