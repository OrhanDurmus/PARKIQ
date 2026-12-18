import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {seal,readSealed,notifyEpoch} from '../ops/preview/restore-transport.mjs';
import {d1Check} from '../ops/preview/protected-read.mjs';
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

test('revocation or a closed D1 checkpoint during cached download prevents key access',async t=>{
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec("create table rp_sync_v1(id,state,attempt,ok); insert into rp_sync_v1 values(1,'verified',99000,100); create table rp_preview_erasure_log(receipt,digest,finished)");
 const receipt='16082d04-dea3-44d4-98f8-0de390fbcba7';
 db.prepare('insert into rp_preview_erasure_log values(?,?,?)').run(receipt,null,100);
 const checkpoint=d1Check({prepare:sql=>({all:()=>({results:db.prepare(sql).all()})})},[{receipt,digest:null}]);
 const scope={owner:'synthetic-owner',path:'fixture',epoch:'2'};
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const ciphertext=await seal(key,Buffer.from('protected fixture'),scope);
 let active=true, keyReads=0;
 const args={...scope,checkpoint,clock:()=>101000,
  key:()=>{keyReads++;return key;},verifySession:()=>active?{id:scope.owner,sessionId:'test-session'}:null};
 for(const revoke of [()=>{active=false;},()=>db.exec("update rp_sync_v1 set state='closed'")]){
  active=true;
  const response=await readSealed({...args,load:()=>{revoke();return ciphertext;}});
  assert.equal(response.status,503);
  assert.equal((await response.arrayBuffer()).byteLength,0);
  assert.equal(keyReads,0);
 }
});
