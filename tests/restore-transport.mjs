import test from 'node:test';
import assert from 'node:assert/strict';
import {seal,readSealed,notifyEpoch} from '../ops/preview/restore-transport.mjs';
test('cached bytes require live authorization and matching object context',async()=>{
 const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const data=Buffer.from('synthetic confidential content');
 const meta={owner:'probe',path:'obj',epoch:'2'};
 const cipher=await seal(k,data,meta);
 assert.ok(!Buffer.from(cipher).includes(data));
 let reads=0;
 const args={...meta,key:()=>{reads++;return k},load:()=>cipher,verifySession:()=>({id:meta.owner,sessionId:'s'}),clock:()=>101000,checkpoint:()=>({state:'verified',ok:100,attempt:99000,total:1,matched:1,pending:0})};
 assert.equal((await readSealed({...args,verifySession:()=>null})).status,401);
 assert.equal(reads,0);
 const ok=await readSealed(args);assert.equal(await ok.text(),data.toString());
 for(const change of [{epoch:'1'},{path:'wrong'},{verifySession:()=>({id:'other',sessionId:'s'})},{load:()=>cipher.slice(1)}]){
 const r=await readSealed({...args,...change});assert.equal(r.status,503);assert.equal((await r.arrayBuffer()).byteLength,0);
 }
});
test('suspended publisher is quiet, next channel receives only an invalidation',async()=>{
 const sent=[];const send=(...a)=>sent.push(a);
 await notifyEpoch({current:()=>({open:false,topic:'old'}),send});
 await notifyEpoch({current:()=>({open:true,topic:'next'}),send});
 assert.deepEqual(sent,[['next',{refresh:true}]]);
});