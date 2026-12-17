import {DatabaseSync} from 'node:sqlite';
import {reserveErasure,reconcilePending} from '../functions/_lib/erasure-log.mjs';
import {readFileSync} from 'node:fs';
function ledger(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../ops/preview/erasure-log.sql',import.meta.url),'utf8'));
 return {db,prepare:sql=>({all:()=>({results:db.prepare(sql).all()}),run:()=>db.prepare(sql).run(),bind:(...args)=>({first:()=>db.prepare(sql).get(...args)})})};
}
import {onRequestPost,host,base} from '../functions/api/account-deletion.js';
import assert from 'node:assert/strict';
import test from 'node:test';
test('partial KV outage, stale listing, retry and foreign ownership',async t=>{
 const DB=ledger(),ticket=crypto.randomUUID();
 const gatewayProof=crypto.randomUUID()+crypto.randomUUID();
 DB.withSession=mode=>{assert.equal(mode,'first-primary');return {prepare:()=>({first:()=>({token:gatewayProof,state:'verified',ok:Math.floor(Date.now()/1000),attempt:Date.now()-1000})})};};
 const uid=crypto.randomUUID(),point=crypto.randomUUID(),foreign=crypto.randomUUID();
 const prefix='community:user:history:'+uid+':',street='community:street:';
 const data=new Map([[prefix+point,{}],[prefix+foreign,{}],[street+point,{ownerId:uid}],[street+foreign,{ownerId:'other'}],['community:user:seen:'+uid,{}]]);
 let fail=true,stale=true,confirmed=false,finished=false;
 const kv={get:async k=>data.get(k)??null,list:async({limit})=>({keys:limit&&stale?[{name:prefix+point}]:[...data.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true}),delete:async k=>{if(fail&&k===street+point)throw Error();data.delete(k)}};
 t.mock.method(globalThis,'fetch',async (url,init)=>{
 if(url.endsWith('/user'))return Response.json({id:uid,email:'qa-delete-'+uid+'@example.invalid',app_metadata:{rp_fixture:'delete-preview-v1'}});
 if(url.includes('request_account')){assert.equal(init.headers['x-rp-proof'],gatewayProof);assert.equal(init.headers.Authorization,'Bearer fixture');return Response.json(ticket);}
 if(url.includes('confirm_kv'))confirmed=true;
 if(url.includes('finish_account')){assert.ok(confirmed);assert.equal(DB.db.prepare('select count(*) n from rp_preview_erasure_log where finished is null').get().n,1);finished=true}
 return Response.json(true);
 });
 const origin='https://'+host;
 const run=()=>onRequestPost({env:{DB,SUPABASE_URL:base,SUPABASE_SERVICE_ROLE_KEY:'mock',SUPABASE_ANON_KEY:'anon',ISPARK_SNAPSHOTS:kv},request:new Request(origin,{method:'POST',headers:{Origin:origin,Authorization:'Bearer fixture'},body:JSON.stringify({confirm:'HESABIMI SİL'})})});
 assert.equal((await run()).status,503);assert.ok(data.has(prefix+point));assert.ok(!confirmed);
 fail=false;assert.equal((await run()).status,503);assert.ok(!finished);
 stale=false;assert.equal((await run()).status,200);assert.ok(finished);assert.deepEqual([...data.keys()],[street+foreign]);
});
test('independent commitment, interruptions and conflicts',async()=>{
 const store=ledger(),uid=crypto.randomUUID(),ticket=crypto.randomUUID();
 await assert.rejects(reserveErasure(null,uid,ticket));
 const finish=await reserveErasure(store,uid,ticket);
 await assert.rejects(reserveErasure(store,crypto.randomUUID(),ticket));
 await assert.rejects(reserveErasure(store,uid,crypto.randomUUID()));
 const retry=await reserveErasure(store,uid,ticket);
 assert.equal(store.db.prepare('select count(*) n from rp_preview_erasure_log where finished is null').get().n,1);
 await retry();await finish();
 await assert.rejects(reserveErasure(store,uid,ticket));
 assert.equal(store.db.prepare('select count(*) n from rp_preview_erasure_log where finished is not null').get().n,1);
});
test('lost commit acknowledgement and retention boundary',async()=>{
 const store=ledger(),ticket=crypto.randomUUID();
 await reserveErasure(store,crypto.randomUUID(),ticket);
 const row=()=>store.db.prepare('select * from rp_preview_erasure_log').get();
 await assert.rejects(reconcilePending(store,async()=> 'unknown'));
 await reconcilePending(store,async()=> 'present');assert.equal(row().finished,null);
 await reconcilePending(store,async x=>x.ticket===ticket?'verified':'unknown');
 assert.ok(row().finished);assert.ok(row().digest);
 store.db.exec('update rp_preview_erasure_log set started=unixepoch()-2592001,finished=unixepoch()-2592000');
 await reconcilePending(store,async()=>assert.fail());
 assert.equal(row().digest,null);assert.equal(row().receipt,ticket);
});