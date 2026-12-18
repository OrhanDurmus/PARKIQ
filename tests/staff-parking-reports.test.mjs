import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { actor, env as previewEnv, previewRequest, mockPreviewShield, withPreviewProof } from './helpers/preview-shield.mjs';
import { onRequestGet, onRequestPatch } from '../functions/api/staff/parking-reports.js';
const env = { SUPABASE_URL:'https://test.supabase.co', SUPABASE_ANON_KEY:'sb_publishable_test_key' };
const req = (status='pending', token='test-token') => new Request('https://staging.example/api/staff/parking-reports?status='+status, { headers: token ? { Authorization:'Bearer '+token } : {} });
test('anonymous staff report request returns 401 before touching storage', async () => {
  const result = await onRequestGet({ request:req('pending',null), env:{ DB:{prepare(){throw Error('DB should not be accessed')}} } });
  assert.equal(result.status,401);
});
test('invalid configuration returns 503 without DB access', async () => {
  const result = await onRequestGet({ request:req(), env:{ DB:{prepare(){throw Error('DB should not be accessed')}} } });
  assert.equal(result.status,503);
});
test('granted permission reads at most 50 reports with bound status', async () => {
  const original=globalThis.fetch;
  let query='', bound='';
  globalThis.fetch=async url => String(url).endsWith('/auth/v1/user')?Response.json({id:'user-123'}):Response.json(true);
  try {
    const DB={prepare(sql){query=sql;return {bind(status){bound=status;return {async all(){return {results:[{id:1,status:'approved'}]}}}}}}};
    const result=await onRequestGet({request:req('approved'),env:{...env,DB}});
    assert.equal(result.status,200);
    assert.equal(result.headers.get('Cache-Control'),'no-store');
    assert.equal(bound,'approved');
    assert.match(query,/LIMIT 50/);
    assert.equal((await result.json()).reports.length,1);
  } finally {globalThis.fetch=original}
});
test('denied permission never reads database', async () => {
  const original=globalThis.fetch;
  globalThis.fetch=async url=>String(url).endsWith('/auth/v1/user')?Response.json({id:'user-123'}):Response.json(false);
  try {
    const result=await onRequestGet({request:req(),env:{...env,DB:{prepare(){throw Error('DB accessed')}}}});
    assert.equal(result.status,403);
  } finally {globalThis.fetch=original}
});

const payload=(changes={})=>({id:7,status:'approved',operationId:crypto.randomUUID(),...changes});
const patchReq=(body,opts)=>previewRequest('/api/staff/parking-reports','PATCH',body,opts);
const noDB={prepare(){assert.fail('unexpected D1 access');}};
function fixture(t,{status='pending',atomic=true}={}){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec("CREATE TABLE parking_accuracy_reports(id INTEGER PRIMARY KEY,status TEXT,archived_at TEXT); CREATE TABLE parking_report_review_audit(id INTEGER PRIMARY KEY,report_id INTEGER,actor_user_id TEXT,decision TEXT,reviewed_at TEXT);"+readFileSync(new URL('../ops/preview/d1-389.sql',import.meta.url),'utf8'));
 db.prepare('INSERT INTO parking_accuracy_reports VALUES (7,?,NULL)').run(status);
 const batches=[];
 const DB={prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {sql,args,run:()=>({meta:{changes:Number(stmt.run(...args).changes)}}),first:()=>stmt.get(...args)}}}}};
 if(atomic)DB.batch=async statements=>{
   batches.push(statements);
   db.exec('BEGIN');
   try {const results=statements.map(x=>x.run());db.exec('COMMIT');return results;}
   catch(e){db.exec('ROLLBACK');throw e;}
 };
 return {db,DB,batches};
}
const invoke=(body,DB=noDB,opts)=>onRequestPatch({request:patchReq(body,opts),env:{...previewEnv,DB:withPreviewProof(DB)}});
test('anonymous moderation fails closed before upstream or DB access',async t=>{
 t.mock.method(globalThis,'fetch',()=>assert.fail('unexpected upstream'));
 const response=await invoke(payload(),noDB,{authenticated:false});
 assert.equal(response.status,403);
 assert.equal((await response.json()).error,'permission_denied');
});
test('moderation rejects the wrong host or Origin before upstream or DB access',async t=>{
 t.mock.method(globalThis,'fetch',()=>assert.fail('unexpected upstream'));
 assert.equal((await invoke(payload(),noDB,{target:'https://unrelated.example.invalid'})).status,403);
 assert.equal((await invoke(payload(),noDB,{headers:{Origin:'https://unrelated.example.invalid'}})).status,403);
});
test('read-only permission cannot approve reports',async t=>{
 const phases=mockPreviewShield(t,{permission:p=>p==='parking_reports.read'});
 assert.equal((await invoke(payload())).status,403);
 assert.deepEqual(phases,[]);
});
test('moderator decision, audit and SHIELD receipt are submitted in one D1 batch',async t=>{
 const phases=mockPreviewShield(t),{DB,db,batches}=fixture(t),body=payload();
 const response=await invoke(body,DB);
 assert.equal(response.status,200);
 assert.equal((await response.json()).operationId,body.operationId);
 assert.equal(batches.length,1);
 assert.equal(batches[0].length,3);
 assert.match(batches[0][0].sql,/status='pending'/);
 assert.deepEqual(batches[0][0].args,['approved',7]);
 assert.deepEqual(batches[0][1].args,[7,actor,'approved']);
 assert.equal(db.prepare('SELECT status FROM parking_accuracy_reports').get().status,'approved');
 assert.equal(db.prepare('SELECT operation_id FROM parking_shield_receipts').get().operation_id,body.operationId);
 assert.deepEqual(phases,['admit','commit']);
});
test('invalid moderation input does not write to DB or request SHIELD admission',async t=>{
 const phases=mockPreviewShield(t);
 for(const changes of [{id:0},{status:'archived'},{id:'1'},{operationId:'not-a-uuid'}]){
  assert.equal((await invoke(payload(changes))).status,400);
 }
 assert.deepEqual(phases,[]);
});
test('previously reviewed report cannot be approved twice',async t=>{
 const phases=mockPreviewShield(t),{DB,db}=fixture(t,{status:'rejected'});
 assert.equal((await invoke(payload(),DB)).status,404);
 assert.equal(db.prepare('SELECT count(*) AS n FROM parking_report_review_audit').get().n,0);
 assert.deepEqual(phases,['admit','missing']);
});
test('moderation fails closed when atomic audit batch is unavailable',async t=>{
 const phases=mockPreviewShield(t),{DB,db}=fixture(t,{atomic:false});
 assert.equal((await invoke(payload(),DB)).status,503);
 assert.equal(db.prepare('SELECT status FROM parking_accuracy_reports').get().status,'pending');
 assert.equal(db.prepare('SELECT count(*) AS n FROM parking_report_review_audit').get().n,0);
 assert.deepEqual(phases,['admit','uncertain']);
});
