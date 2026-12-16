import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {review,authority,bridge} from '../functions/_lib/shield389.mjs';
function fixture(fault){
 const sql=new DatabaseSync(':memory:');
 sql.exec("CREATE TABLE parking_accuracy_reports(id INTEGER PRIMARY KEY,status TEXT,archived_at TEXT); INSERT INTO parking_accuracy_reports VALUES (1,'pending',NULL); CREATE TABLE parking_report_review_audit(id INTEGER PRIMARY KEY,report_id INTEGER,actor_user_id TEXT,decision TEXT,reviewed_at TEXT);"+readFileSync('ops/preview/d1-389.sql','utf8'));
 const db={
  prepare:q=>({bind:(...p)=>({first:()=>sql.prepare(q).get(...p),run:()=>({meta:sql.prepare(q).run(...p)})})}),
  batch(stmts){sql.exec('BEGIN');try{const out=stmts.map(s=>s.run());sql.exec('COMMIT');return out}catch(e){sql.exec('ROLLBACK');throw e}}
 };
 let row,hash;
 const calls=[];
 async function send(phase,op){
  calls.push(phase);
  assert.match(op.fingerprint,/^[a-f0-9]{64}$/);
  if(phase===fault)throw Error('timeout');
  if(hash&&hash!==op.fingerprint)return {state:'conflict'};
  hash=op.fingerprint;
  if(phase==='admit'){
   if(row)return row;
   row={state:'running'};return {state:'admitted'};
  }
  return row=phase==='uncertain'?{state:'uncertain',status:503}:{state:'completed',status:phase==='missing'?404:200};
 }
 const payload={id:1,status:'approved',operationId:crypto.randomUUID()};
 return {sql,calls,run:(changes={},actor='test')=>review(db,send,actor,{...payload,...changes}),count:()=>sql.prepare('select count(*) n from parking_report_review_audit').get().n};
}
test('missing authority and wrong host fail closed',async()=>{
 const f=fixture();assert.equal(await f.run({},null),403);assert.equal(f.calls.length,0);
 assert.equal(await authority(new Request('https://example.org'),{}),null);
 await assert.rejects(bridge({})('admit',{}));
});
test('admission failure prevents D1',async()=>{const f=fixture('admit');assert.equal(await f.run(),503);assert.equal(f.count(),0)});
test('duplicate and changed payload',async()=>{
 const f=fixture();assert.equal(await f.run(),200);assert.equal(await f.run(),200);assert.equal(await f.run({status:'rejected'}),409);assert.equal(f.count(),1);
});
test('lost closure after D1 commit, resolve once from evidence',async()=>{
 const f=fixture('commit');assert.equal(await f.run(),503);assert.equal(f.count(),1);
 assert.equal(await f.run(),200);assert.equal(await f.run(),200);assert.equal(f.count(),1);
 assert.deepEqual(f.calls,['admit','commit','uncertain','admit','resolve','admit']);
});
test('mismatched evidence blocks resolution',async()=>{
 const f=fixture('commit');await f.run();f.sql.exec("update parking_accuracy_reports set status='pending'");
 assert.equal(await f.run(),503);assert.ok(!f.calls.includes('resolve'));
});
test('receipt failure rolls back both effects',async()=>{
 const f=fixture();f.sql.exec('DROP TABLE parking_shield_receipts');assert.equal(await f.run(),503);assert.equal(f.count(),0);
 assert.equal(f.sql.prepare('select status from parking_accuracy_reports').get().status,'pending');
});
test('missing report returns recorded 404',async()=>assert.equal(await fixture().run({id:2}),404));
test('bridge sends only to preview and rejects redirects',async t=>{
 const op={operation_id:crypto.randomUUID(),actor:crypto.randomUUID(),fingerprint:'a'.repeat(64)};
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(new URL(url).origin,'https://dwlphvkcmvuroljxcdnq.supabase.co');
  assert.equal(init.redirect,'manual');
  assert.deepEqual(JSON.parse(init.body),{...op,phase:'admit'});
  return new Response(null,{status:302});
 });
 await assert.rejects(bridge({SUPABASE_SERVICE_ROLE_KEY:'sb_secret_fixture'})('admit',op),/bridge_302/);
});
