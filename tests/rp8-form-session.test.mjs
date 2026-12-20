import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const code=readFileSync(new URL('../hesap-silme/form.mjs',import.meta.url),'utf8')
  .replace(/await import\([^)]+\)/,'({createClient:()=>mock})');

async function setup(fixture='delete-preview-v1'){
  let uid='A', calls=[], pending;
  const btn={disabled:true},form={querySelector:()=>btn},refresh={disabled:true},out={};
  const document={querySelector:k=>({'#erase':form,'#track':refresh,'#receipt':out})[k]};
  const mock={auth:{
    getUser:async()=>({data:{user:{id:'A',app_metadata:{rp_fixture:fixture}}}}),
    getSession:async()=>{if(uid==='fail')throw Error();return {data:{session:uid?{user:{id:uid},access_token:uid}:null}}}
  }};
  const fetch=async(u,o)=>{
    if(u==='/api/auth-config')return {json:()=>({url:'https://dwlphvkcmvuroljxcdnq.supabase.co'})};
    calls.push([o.method,o.headers.Authorization]);
    if(o.method==='POST'&&pending)await pending;
    return {ok:true,json:()=>({data:o.method==='POST'?'TEST-1':null})};
  };
  await Function('document','fetch','mock','return (async()=>{'+code+'})()')(document,fetch,mock);
  calls.length=0;
  return {btn,form,refresh,out,calls,setUser:v=>{uid=v},setPending:v=>{pending=v},send:()=>form.onsubmit({preventDefault(){}})};
}
for(const [name,uid] of [['account changed','B'],['session ended',null],['session failure','fail']]){
  test('RP-8 rejects '+name+' before sending a deletion request',async()=>{
    const s=await setup(); assert.equal(s.btn.disabled,false);
    s.setUser(uid); await s.send();
    assert.deepEqual(s.calls,[]);assert.equal(s.btn.disabled,true);assert.equal(s.refresh.disabled,false);
    assert.match(s.out.textContent,/doğrulanamadı/);
  });
}
test('RP-8 allows one request and blocks concurrent track and submit',async()=>{
  const s=await setup(); let release;
  s.setPending(new Promise(resolve=>{release=resolve}));
  const first=s.send();await Promise.resolve();await Promise.resolve();
  assert.equal(s.refresh.disabled,true);
  await Promise.all([s.send(),s.refresh.onclick()]);
  release();await first;
  assert.deepEqual(s.calls,[['POST','Bearer A']]);
  assert.equal(s.btn.disabled,true);assert.equal(s.refresh.disabled,false);
  assert.match(s.out.textContent,/TEST-1/);
});
test('RP-8 keeps actual non-fixture accounts disabled',async()=>{
  const s=await setup('');assert.equal(s.btn.disabled,true);await s.send();assert.deepEqual(s.calls,[]);
});
test('RP-8 tracking never queries a newly switched account',async()=>{
  const s=await setup();s.setUser('B');await s.refresh.onclick();assert.deepEqual(s.calls,[]);
  assert.equal(s.btn.disabled,true);assert.match(s.out.textContent,/Yeniden giriş/);
});
