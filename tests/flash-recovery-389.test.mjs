import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recoverFlash} from '../functions/_lib/flash-recovery.mjs';
import {key,historyPrefix as hp} from '../functions/_lib/flash-message.mjs';
function fixture(){
 const id=crypto.randomUUID(),old={id:crypto.randomUUID(),message:'old',expiresAt:Date.now()+7200000};
 const entries=new Map([[key,old],[hp+old.id,old]]);
 const kv={get:async k=>entries.get(k)??null,put:async(k,v)=>entries.set(k,JSON.parse(v)),delete:async k=>entries.delete(k)};
 let hash,plan,state='running',started=Date.now();
 const phases=[],wait=[];
 const send=async (phase,op)=>{
  phases.push(phase);
  if(hash&&hash!==op.fingerprint)return {state:'conflict'};
  hash=op.fingerprint;
  if(state==='completed')return {state,status:200};
  if(phase==='claim')return {state:'claimed',plan,prior:state,started};
  if(phase==='plan'){plan=op.payload;return {state:'saved'}}
  if(phase==='finish'){state='completed';return {state,status:200}}
  state=phase==='cancel'?'cancelled':'uncertain';return {state};
 };
 const run=(args={})=>recoverFlash({id,kv,actor:'synthetic',body:{message:'new',durationHours:1},send,pause:async ms=>wait.push(ms),...args});
 return {id,old,entries,kv,phases,wait,run,send};
}
test('partial history then unavailable current, resume saved plan',async()=>{
 const f=fixture(),put=f.kv.put;
 f.kv.put=async(k,v)=>{if(k===key)throw Error();await put(k,v)};
 assert.equal((await f.run({attempts:1})).code,503);
 assert.deepEqual(f.entries.get(hp+f.old.id),f.old);
 f.kv.put=put;
 assert.ok((await f.run()).recovered);
 assert.deepEqual(f.entries.get(key),f.entries.get(hp+f.id));
 assert.equal(f.entries.get(hp+f.old.id).removalReason,'replaced');
 assert.equal(f.phases.filter(p=>p==='plan').length,1);
});
test('lost active ack and damaged history automatically heal',async()=>{
 const f=fixture(),put=f.kv.put;
 f.kv.put=async(k,v)=>{await put(k,v);if(k===key){f.entries.set(hp+f.id,{id:f.id,message:'damaged'});throw Error()}};
 assert.equal((await f.run()).code,200);assert.deepEqual(f.wait,[1100]);
 assert.deepEqual(f.entries.get(key),f.entries.get(hp+f.id));
 assert.equal(f.entries.size,3);
});
test('offline before snapshot and backoff',async()=>{
 const f=fixture(),get=f.kv.get;let n=2;
 f.kv.get=async k=>{if(n-->0)throw Error();return get(k)};
 assert.ok((await f.run()).recovered);assert.deepEqual(f.wait,[1100,2200]);
});
test('lost SHIELD finish reply is idempotent',async()=>{
 const f=fixture();
 const r=await f.run({send:async(p,o)=>{const v=await f.send(p,o);if(p==='finish')throw Error();return v}});
 assert.ok(r.replayed);assert.equal(f.entries.size,3);
 assert.equal((await f.run({body:{message:'other',durationHours:1}})).code,409);
});
test('delete acknowledgment lost, previous retained in history only',async()=>{
 const f=fixture();f.kv.delete=async k=>{f.entries.delete(k);throw Error()};
 assert.ok((await f.run({remove:true})).recovered);
 assert.equal(f.entries.get(hp+f.old.id).removalReason,'admin_removed');assert.ok(!f.entries.has(key));
});
test('persistent outage never marked complete',async()=>{
 const f=fixture();f.kv.put=async()=>{throw Error()};
 assert.equal((await f.run()).code,503);assert.ok(!f.phases.includes('finish'));
 assert.equal(f.phases.filter(p=>p==='uncertain').length,3);
});
test('foreign current survives recovery',async()=>{
 const f=fixture(),put=f.kv.put;
 f.kv.put=async(k,v)=>{if(k===key){f.entries.set(key,{id:'different'});throw Error()}await put(k,v)};
 assert.equal((await f.run()).code,503);assert.equal(f.entries.get(key).id,'different');
});
test('stale edit and invalid UUID fail without KV effects',async()=>{
 const f=fixture();assert.equal((await f.run({id:'invalid'})).code,400);
 assert.equal((await f.run({body:{message:'a',editId:crypto.randomUUID(),durationHours:1}})).code,409);
 assert.equal(f.entries.size,2);
});
test('new session restores exact intent and UUID and rejects isolated work',async()=>{
 const {resumeArgs}=await import('../functions/_lib/flash-recovery.mjs');
 const f=fixture(),put=f.kv.put;
 let saved;
 f.kv.put=async(k,v)=>{if(k===key)throw Error();return put(k,v)};
 const first=await f.run({attempts:1,send:(p,o)=>{
  if(p==='claim')saved={state:'pending',intent:o.payload,id:o.operation_id};
  return f.send(p,o);
 }});
 assert.equal(first.code,503);
 f.kv.put=put;
 assert.ok((await f.run(resumeArgs(saved))).recovered);
 assert.equal(f.entries.get(key).id,saved.id);
 assert.throws(()=>resumeArgs({...saved,intent:{...saved.intent,scope:'isolated'}}));
});
