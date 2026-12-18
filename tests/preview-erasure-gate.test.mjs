import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {guardPreviewRequest,requiresErasureProof,previewHost} from '../functions/_lib/preview-erasure-gate.mjs';
import {onRequestPost as previewRpc} from '../functions/api/preview-rpc.js';
import {onRequestGet as deletionStatus, onRequestPost as deletionRequest} from '../functions/api/deletion-request.js';
import {previewRpcFetch} from '../src/preview-rpc.mjs';
const now=1797512700000,s=now/1000;
const id='e8f20453-670e-4ec4-9cac-9a8e7639fb58', d='a'.repeat(64), key='a'.repeat(36)+'b'.repeat(36);
const req=(path='/api/account-deletion',method='POST',host=previewHost,headers)=>new Request('https://'+host+path,{method,headers});
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE rp_sync_v1(id,attempt,ok,state,token);CREATE TABLE rp_preview_erasure_log(receipt,digest,started,finished);');
 db.prepare('INSERT INTO rp_sync_v1 VALUES(1,?,?,?,?)').run(now-1000,s-1,'verified',key);
 db.prepare('INSERT INTO rp_preview_erasure_log VALUES(?,?,?,?)').run(id,d,s-2,s-1);
 const source=[{r:id,d,t:s-1}];
 const f={db,source,reads:0,calls:0};
 f.env={SUPABASE_URL:'https://dwlphvkcmvuroljxcdnq.supabase.co/',SUPABASE_ANON_KEY:'fake-public',DB:{
  withSession(mode){assert.equal(mode,'first-primary');return {prepare:q=>({first:()=>db.prepare(q).get(),all:()=>db.prepare(q).all()}),batch:async a=>a.map(x=>({results:x.all()}))};}
 }};
 f.fetcher=async(url,init)=>{f.reads++;assert.match(url,/^https:\/\/dwlphvkcmvuroljxcdnq\.supabase\.co\/rest\/v1\/rpc\/rp_preview_sync_snapshot$/);assert.equal(init.redirect,'manual');assert.equal(init.headers['x-rp-proof'],key);return Response.json(source)};
 f.run=(request=req())=>guardPreviewRequest({request,env:f.env,next:()=>{f.calls++;return new Response('protected')}},{fetcher:f.fetcher,clock:()=>now});
 return f;
}
test('valid and current witness runs handler',async()=>{const f=setup();assert.equal(await (await f.run()).text(),'protected');assert.equal(f.calls,1);assert.equal(f.reads,1);});
for(const [name,alter] of [
 ['missing D1 checkpoint',f=>f.db.exec('DELETE FROM rp_sync_v1')],
 ['missing D1 record',f=>f.db.exec('DELETE FROM rp_preview_erasure_log')],
 ['wrong digest',f=>f.db.exec("UPDATE rp_preview_erasure_log SET digest='"+'b'.repeat(64)+"'")],
 ['bad digest shape',f=>f.db.exec("UPDATE rp_preview_erasure_log SET digest='bad'")],
 ['incomplete imha',f=>f.db.exec('UPDATE rp_preview_erasure_log SET finished=NULL')],
 ['extra row',f=>f.db.exec('INSERT INTO rp_preview_erasure_log SELECT * FROM rp_preview_erasure_log')],
 ['stale checkpoint',f=>f.db.exec('UPDATE rp_sync_v1 SET ok=ok-241,attempt=attempt-241000')],
 ['future checkpoint',f=>f.db.exec('UPDATE rp_sync_v1 SET ok=ok+20')],
 ['newer unsuccessful attempt',f=>f.db.exec('UPDATE rp_sync_v1 SET attempt=attempt+10000')],
 ['closed checkpoint',f=>f.db.exec("UPDATE rp_sync_v1 SET state='closed'")],
 ['missing binding',f=>delete f.env.DB],
 ['wrong Supabase project',f=>f.env.SUPABASE_URL='https://example.invalid'],
 ['empty manifest',f=>f.source.pop()],
 ['bad shape manifest',f=>f.source[0].t='bad'],
 ['replayed/duplicate source proof',f=>f.source.push({...f.source[0]})],
 ['cached witness',f=>f.fetcher=async()=>Response.json(f.source,{headers:{Age:'5'}})],
 ['redirected witness',f=>f.fetcher=async()=>Response.redirect('https://example.invalid',302)],
 ['upstream unavailable',f=>f.fetcher=async()=>new Response('',{status:503})],
 ['upstream aborted',f=>f.fetcher=async()=>{throw new DOMException('abort','TimeoutError')}],
 ['state changed during read',f=>{const old=f.fetcher;f.fetcher=async(...args)=>{const out=await old(...args);f.db.exec("UPDATE rp_sync_v1 SET state='closed'");return out;};}]
])test(name+' blocks before handler',async()=>{const f=setup();alter(f);const x=await f.run();assert.equal(x.status,503);assert.match(x.headers.get('Cache-Control'),/no-store/);assert.deepEqual(await x.json(),{ok:false,error:'preview_erasure_unverified'});assert.equal(f.calls,0);});
test('private routes classified, public reads and out-of-scope hosts unchanged',async()=>{
 for(const p of ['/account/','/hesap-silme/','/admin/api/users','/staff','/api/staff/tasks','/api/member-access','/api/deletion-request','/api/%64eletion-request','/api/future'])assert.ok(requiresErasureProof(req(p,'GET')),p);
 for(const p of ['/','/gizlilik/','/api/parking','/api/auth-config'])assert.equal(requiresErasureProof(req(p,'GET')),false,p);
 assert.ok(requiresErasureProof(req('/api/parking','GET',previewHost,{Authorization:'Bearer test'})));
 for(const h of ['rotapark.com.tr','rotapark-staging.pages.dev','preview.example.invalid'])assert.equal(requiresErasureProof(req('/account/','GET',h)),false);
 const f=setup();delete f.env.DB;assert.equal((await f.run(req('/api/parking','GET'))).status,200);assert.equal(f.calls,1);
});

test('Preview RPC forwards only a server proof derived from the primary D1 record',async t=>{
 const f=setup(), origin='https://'+previewHost;
 const request=new Request(origin+'/api/preview-rpc?name=rotapark_my_role',{
  method:'POST',headers:{Origin:origin,Authorization:'Bearer fixture','x-rp-proof':'browser input','x-rp-checkpoint':'browser input'},body:'{}'
 });
 const data={};
 let forwarded=0;
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(url,'https://dwlphvkcmvuroljxcdnq.supabase.co/rest/v1/rpc/rotapark_my_role');
  assert.equal(init.headers['x-rp-proof'],key);
  assert.equal(init.headers['x-rp-checkpoint'],createHash('sha256').update(id+':'+d).digest('hex'));
  assert.equal(init.headers.Authorization,'Bearer fixture');
  assert.equal(init.redirect,'manual');
  forwarded++;
  return Response.json('admin');
 });
 const render=()=>{
  const ctx={request:request.clone(),env:f.env,data};
  return guardPreviewRequest({...ctx,next:()=>previewRpc(ctx)},{fetcher:f.fetcher,clock:()=>now});
 };
 const ok=await render();
 assert.equal(await ok.json(),'admin');
 assert.match(ok.headers.get('Cache-Control'),/no-store/);
 assert.equal(ok.headers.get('x-rp-proof'),null);
 f.db.exec('UPDATE rp_preview_erasure_log SET finished=NULL');
 assert.equal((await render()).status,503);
 assert.equal(forwarded,1);
 const unlisted=new Request(origin+'/api/preview-rpc?name=rp8_preview_lease',{
  method:'POST',headers:{Origin:origin,Authorization:'Bearer fixture'},body:'{}'
 });
 assert.equal((await previewRpc({request:unlisted,env:f.env,data})).status,404);
});

test('only hosted Preview browser RPC requests use the same-origin gateway',async()=>{
 const origin='https://'+previewHost, project='https://dwlphvkcmvuroljxcdnq.supabase.co';
 const fetcher=async input=>input;
 const send=previewRpcFetch(fetcher,origin);
 const other=previewRpcFetch(fetcher,'https://example.invalid');
 const rpc=project+'/rest/v1/rpc/rotapark_my_role';
 const request=await send(rpc,{method:'POST',headers:{Authorization:'Bearer fixture'},body:'{}'});
 assert.equal(request.url,origin+'/api/preview-rpc?name=rotapark_my_role');
 assert.equal(request.headers.get('Authorization'),'Bearer fixture');
 assert.equal(await request.text(),'{}');
 assert.equal(await send(project+'/auth/v1/user'),project+'/auth/v1/user');
 assert.equal(await other(rpc),rpc);
});

test('Preview RPC and RP-8 use the compatible transport and reject redirects',async t=>{
 const f=setup(),origin='https://'+previewHost;
 const data={previewErasureProof:{token:key,manifest:createHash('sha256').update(id+':'+d).digest('hex')}};
 const cases=[
  [previewRpc,'POST','/api/preview-rpc?name=rotapark_my_role','rotapark_my_role'],
  [deletionStatus,'GET','/api/deletion-request','rotapark_deletion_status'],
  [deletionRequest,'POST','/api/deletion-request','rotapark_request_account_deletion']
 ];
 let expected,redirect=false, calls=0;
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(init.redirect,'manual');
  assert.equal(url,'https://dwlphvkcmvuroljxcdnq.supabase.co/rest/v1/rpc/'+expected);
  assert.equal(init.headers.Authorization,'Bearer fixture');
  assert.equal(init.headers['x-rp-proof'],key);
  calls++;
  return redirect?new Response(JSON.stringify({data:'unexpected'}),{status:302,headers:{Location:'https://example.invalid'}}):Response.json('fixture');
 });
 for(const [handler,method,path,rpc] of cases){
  expected=rpc;
  const run=()=>handler({request:new Request(origin+path,{method,headers:{Origin:origin,Authorization:'Bearer fixture'},...(method==='POST'?{body:'{}'}:{})}),env:f.env,data});
  redirect=false;
  assert.equal((await run()).status,200);
  redirect=true;
  const denied=await run();
  assert.equal(denied.status,503);
  assert.equal(denied.headers.get('Location'),null);
 }
 assert.equal(calls,6);
});
