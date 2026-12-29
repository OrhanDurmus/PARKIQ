import test from 'node:test';
import assert from 'node:assert/strict';
import {guardNativeStaging,nativeOrigin,nativeStagingRequest,nativeStagingHost} from '../functions/_lib/native-staging.mjs';
import {previewHost,previewProject} from '../functions/_lib/preview-erasure-gate.mjs';
import {previewRpcFetch} from '../src/preview-rpc.mjs';
import {onRequestPost as rpc} from '../functions/api/preview-rpc.js';
const now=1797512700000,s=now/1000,id='e8f20453-670e-4ec4-9cac-9a8e7639fb58',token='a'.repeat(36)+'b'.repeat(36);
function fixture(){
 let calls=0,reads=0;
 const row={attempt:now-1000,ok:s-1,state:'verified',token};
 const env={SUPABASE_URL:previewProject,SUPABASE_ANON_KEY:'fixture',DB:{withSession(mode){assert.equal(mode,'first-primary');return {prepare:q=>({first:()=>row}),batch:async()=>[{results:[row]},{results:[{receipt:id,digest:null,started:s-2,finished:s-1}]}]}}}};
 const opts={clock:()=>now,fetcher:async()=>{reads++;return Response.json([{r:id,d:null,t:s-1}])}};
 const run=(path,method='GET',headers={Origin:nativeOrigin},next)=>guardNativeStaging({request:new Request('https://'+nativeStagingHost+path,{method,headers,...(method==='POST'?{body:'{}'}:{})}),env,data:{},next:()=>{calls++;return next?next():Response.json({ok:true})}},opts);
 return {env,run,row,opts,calls:()=>calls,reads:()=>reads};
}
test('native QA read requires verified isolated D1 and sends exclusive CORS',async()=>{
 const f=fixture(),r=await f.run('/api/auth-config');
 assert.equal(r.status,200);assert.equal(r.headers.get('Access-Control-Allow-Origin'),nativeOrigin);assert.equal(r.headers.get('Access-Control-Allow-Credentials'),null);assert.equal(f.calls(),1);assert.equal(f.reads(),1);
});
test('misbound or unavailable DB denies native reads without handler',async()=>{
 const f=fixture();delete f.env.DB;assert.equal((await f.run('/api/parking')).status,503);f.env.SUPABASE_URL='https://wrong.supabase.co';assert.equal((await f.run('/api/auth-config')).status,503);assert.equal(f.calls(),0);
});
test('preflight only permits explicit methods and safe transport headers',async()=>{
 const f=fixture(),h={Origin:nativeOrigin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'Authorization, Content-Type'};
 assert.equal((await f.run('/api/preview-rpc?name=rotapark_my_role','OPTIONS',h)).status,204);
 assert.equal((await f.run('/api/preview-rpc?name=rotapark_my_role','OPTIONS',{...h,'Access-Control-Request-Headers':'x-rp-proof'})).status,403);
 assert.equal((await f.run('/api/deletion-request','OPTIONS',h)).status,403);assert.equal(f.calls(),0);assert.equal(f.reads(),0);
});
test('no mutation, arbitrary RPC, encoded path or administrative access on native QA origin',async()=>{
 const f=fixture();
 for(const [path,method] of [['/api/deletion-request','POST'],['/api/account-deletion','POST'],['/api/otp-preflight?extra=1','POST'],['/api/otp-preflight','GET'],['/api/community-parking','DELETE'],['/api/community-parking','POST'],['/api/preview-rpc?name=rotapark_list_staff','POST'],['/api/preview-rpc?name=rotapark_my_role&name=rotapark_list_staff','POST'],['/api/staff/capability','GET'],['/api/%6dember-access','GET'],['/admin/','GET']])assert.equal((await f.run(path,method)).status,403,path);
 assert.equal(f.calls(),0);assert.equal(f.reads(),0);
});
test('auth required before member requests and role RPC',async()=>{
 const f=fixture();assert.equal((await f.run('/api/member-access')).status,401);assert.equal((await f.run('/api/preview-rpc?name=rotapark_my_role','POST')).status,401);assert.equal(f.calls(),0);
 const r=await f.run('/api/member-access','GET',{Origin:nativeOrigin,Authorization:'Bearer test'});assert.equal(r.status,200);assert.equal(f.calls(),1);
});
test('foreign origins and redirects fail; external staff page stays protected',async()=>{
 const f=fixture();assert.equal((await f.run('/api/auth-config','GET',{Origin:'https://evil.invalid'})).status,403);assert.equal((await f.run('/api/auth-config','GET',{})).status,403);
 const r=await f.run('/staff/','GET',{});assert.equal(r.status,302);assert.equal(r.headers.get('Location'),'https://'+previewHost+'/staff/');
 assert.equal((await f.run('/api/auth-config','GET',{Origin:nativeOrigin},()=>Response.redirect('https://evil.invalid'))).status,503);
 assert.equal(nativeStagingRequest(new Request('https://rotapark.com.tr/api/auth-config')),false);
});
test('native RPC client sends only the current member role to local bridge',async()=>{
 const send=previewRpcFetch(async request=>request,nativeOrigin,true);
 const req=await send(previewProject+'/rest/v1/rpc/rotapark_my_role',{method:'POST',headers:{Authorization:'Bearer test','x-rp-proof':'forged',apikey:'public'},body:'{}'});
 assert.equal(req.url,nativeOrigin+'/api/preview-rpc?name=rotapark_my_role');assert.equal(req.headers.get('Authorization'),'Bearer test');assert.equal(req.headers.get('x-rp-proof'),null);assert.equal(req.headers.get('apikey'),null);assert.equal(await req.text(),'{}');
 assert.equal((await send(previewProject+'/rest/v1/rpc/rotapark_list_staff',{method:'POST'})).status,403);
});
test('native RPC handler alone rejects management methods and wrong origin',async()=>{
 for(const [name,origin] of [['rotapark_list_staff',nativeOrigin],['rotapark_my_role','https://evil.invalid']]){
  const response=await rpc({request:new Request('https://'+nativeStagingHost+'/api/preview-rpc?name='+name,{method:'POST',headers:{Origin:origin,Authorization:'Bearer fixture'},body:'{}'}),env:{},data:{}});
  assert.ok([403,404].includes(response.status));
 }
});

test('anonymous public read retries a refreshing checkpoint then verifies proof',async()=>{
 const f=fixture();f.row.state='closed';let sleeps=0;f.opts.sleep=async()=>{sleeps++;f.row.state='verified';};
 assert.equal((await f.run('/api/community-parking')).status,200);assert.equal(sleeps,1);assert.equal(f.calls(),1);assert.equal(f.reads(),1);
});
test('persistent closed checkpoint remains closed after two retries',async()=>{
 const f=fixture();f.row.state='closed';let sleeps=0;f.opts.sleep=async()=>{sleeps++;};
 assert.equal((await f.run('/api/community-parking')).status,503);assert.equal(sleeps,2);assert.equal(f.calls(),0);
});
test('authenticated read does not retry a closed checkpoint',async()=>{
 const f=fixture();f.row.state='closed';f.opts.sleep=async()=>{throw Error('unexpected retry');};
 assert.equal((await f.run('/api/member-access','GET',{Origin:nativeOrigin,Authorization:'Bearer fixture'})).status,503);assert.equal(f.calls(),0);
});

test('OTP exception is exact, anonymous and proof-gated',async()=>{
 const f=fixture(),h={Origin:nativeOrigin};
 for(const headers of [{},{Origin:'https://evil.invalid'},{...h,Authorization:'Bearer fixture'},{...h,Cookie:'fixture=1'}])assert.equal((await f.run('/api/otp-preflight','POST',headers)).status,403);
 assert.equal((await f.run('/api/otp-preflight','OPTIONS',{...h,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'Content-Type'})).status,204);
 assert.equal(f.calls(),0);
 f.row.state='closed';assert.equal((await f.run('/api/otp-preflight','POST',h)).status,503);assert.equal(f.calls(),0);
 f.row.state='verified';assert.equal((await f.run('/api/otp-preflight','POST',h)).status,200);assert.equal(f.calls(),1);
});
