import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {runPreviewScheduledErasure} from '../ops/preview/scheduled-erasure-adapter.mjs';
import {reserveErasure} from '../functions/_lib/erasure-log.mjs';
import {eraseCommunityFixture} from '../functions/_lib/erase-community-fixture.mjs';
const subject='b2afdbec-a83f-4ef2-a289-89e869deb202',ticket='58b7f5d4-81ef-4f01-ace4-1c19b0fc27b4',lease='51c77a21-1907-4ffd-a20b-f90c994167b4',point='b32c4817-c913-4fe6-92ea-c6dd612101b1';
const key='community:user:seen:'+subject,history='community:user:history:'+subject+':'+point,street='community:street:'+point;
function scenario({failAt,ownsPoint=true,cold=false,locked=false}={}){
 const d=new DatabaseSync(':memory:');
 d.exec("CREATE TABLE rp_preview_erasure_log(receipt TEXT PRIMARY KEY,digest TEXT UNIQUE,started INTEGER DEFAULT(unixepoch()),finished INTEGER);");
 const DB={prepare(s){let x=d.prepare(s);const b=args=>({first:async()=>x.get(...args),all:async()=>({results:x.all(...args)})});return {...b([]),bind:(...args)=>b(args)};}};
 let data=new Map([[key,{ownerId:subject}],[history,{ownerId:subject}],[street,{ownerId:ownsPoint?subject:'other'}],['unrelated',{ownerId:'other'}]]);
 const v={state:'pending',auth:true,trace:[],calls:0,d,data,failAt};
 const KV={get:async k=>data.get(k)??null,list:async({prefix})=>({keys:[...data.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true}),delete:async k=>{v.trace.push('KV');assert.ok(d.prepare('SELECT 1 FROM rp_preview_erasure_log WHERE receipt=?').get(ticket));if(v.failAt==='kv'){v.failAt=null;throw Error('interrupted');}data.delete(k);}};
 const rpc=async(name,input)=>{
  if(name==='rp8_preview_lease'){
   if(locked||v.state==='done'||v.state==='pending'&&!input.p_new)return null;
   v.state=v.state==='pending'?'processing':v.state;return {ticket,subject,lease,state:v.state};
  }
  assert.deepEqual(input,{p_ticket:ticket,p_lease:lease});
  if(name==='rp8_preview_finish'){assert.equal(v.state,'processing');assert.equal(data.has(key),false);v.trace.push('Auth');v.calls++;v.auth=false;v.state='auth_done';if(v.failAt==='afterAuth'){v.failAt=null;throw Error('response lost');}return true;}
  if(name==='rp8_preview_ack'){assert.ok(d.prepare('SELECT finished FROM rp_preview_erasure_log WHERE receipt=?').get(ticket).finished);v.trace.push('ack');if(v.failAt==='ack'){v.failAt=null;throw Error('ack reset');}v.state='done';return true;}
  assert.fail(name);
 };
 v.run=()=>runPreviewScheduledErasure({DB,KV,canStart:async()=>!cold,rpc,reserve:reserveErasure,erase:eraseCommunityFixture});
 return v;
}
test('D1 reserved before KV deletes; Auth then D1 finish then ack',async()=>{const s=scenario();assert.equal(await s.run(),'completed');assert.equal(await s.run(),'idle');assert.deepEqual(s.trace,['KV','KV','KV','Auth','ack']);assert.equal(s.auth,false);assert.equal(s.calls,1);assert.deepEqual([...s.data.keys()],['unrelated']);});
test('existing lease rejects a second claim',async()=>{const s=scenario({locked:true});assert.equal(await s.run(),'idle');assert.deepEqual(s.trace,[]);});
test('closed gate cannot claim a new request',async()=>{const s=scenario({cold:true});assert.equal(await s.run(),'idle');assert.equal(s.auth,true);});
test('KV outage leaves Auth intact; same ticket resumes',async()=>{const s=scenario({failAt:'kv'});await assert.rejects(s.run(),/interrupted/);assert.equal(s.auth,true);assert.equal(s.d.prepare('SELECT finished FROM rp_preview_erasure_log').get().finished,null);assert.equal(await s.run(),'completed');assert.equal(s.calls,1);});
test('lost Auth result resumes D1 without a second Auth/KV execution',async()=>{const s=scenario({failAt:'afterAuth'});await assert.rejects(s.run(),/response lost/);assert.equal(s.auth,false);assert.equal(s.d.prepare('SELECT finished FROM rp_preview_erasure_log').get().finished,null);assert.equal(await s.run(),'completed');assert.equal(s.calls,1);assert.equal(s.trace.filter(x=>x==='KV').length,3);});
test('lost acknowledgement keeps completed D1; retry does not erase twice',async()=>{const s=scenario({failAt:'ack'});await assert.rejects(s.run(),/ack reset/);assert.equal(await s.run(),'completed');assert.equal(s.calls,1);});
test('foreign owner street key remains untouched',async()=>{const s=scenario({ownsPoint:false});assert.equal(await s.run(),'completed');assert.ok(s.data.has(street));});
test('dependent D1 support record blocks deletion',async()=>{const s=scenario();s.d.exec('CREATE TABLE contact_support_requests(email TEXT)');s.d.prepare('INSERT INTO contact_support_requests VALUES(?)').run('qa-delete-'+subject+'@example.invalid');await assert.rejects(s.run(),/needs review/);assert.equal(s.auth,true);assert.deepEqual(s.trace,[]);});
test('corrupt D1 fingerprint blocks deletion',async()=>{const s=scenario();s.d.prepare('INSERT INTO rp_preview_erasure_log(receipt,digest) VALUES(?,?)').run(ticket,'0'.repeat(64));await assert.rejects(s.run(),/receipt/);assert.equal(s.auth,true);assert.deepEqual(s.trace,[]);});
