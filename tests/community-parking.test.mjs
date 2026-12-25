import assert from 'node:assert/strict';
import {test} from 'node:test';
import {onRequestDelete,onRequestPost,onRequestGet,reserveCommunityQuota} from '../functions/api/community-parking.js';

const mockDB={prepare:()=>({bind:()=>({run:async()=>({success:true,meta:{changes:1}})})})};
const env={DB:mockDB,SUPABASE_URL:'https://rotapark-test.supabase.co',SUPABASE_ANON_KEY:'test-anon-key',ISPARK_SNAPSHOTS:{put:async()=>{},get:async()=>null}};
const originalFetch=globalThis.fetch;
async function attempt(lat,lng,displayName='Test'){
 globalThis.fetch=async(url)=>new Response(url.includes('/auth/v1/user')?JSON.stringify({id:'test-user',email:'private-alias@example.test',user_metadata:{full_name:'Private OAuth Name'}}):'false',{status:200,headers:{'Content-Type':'application/json'}});
 const request=new Request('https://rotapark.test/api/community-parking',{method:'POST',headers:{Authorization:'Bearer test-session','Content-Type':'application/json'},body:JSON.stringify({lat,lng,type:'space',ownerToken:'a'.repeat(64),note:'',address:'Test',displayName})});
 try{return await onRequestPost({request,env})}finally{globalThis.fetch=originalFetch}
}
test('Ankara and Izmir street reports are accepted',async()=>{
 for(const [lat,lng] of [[39.9334,32.8597],[38.4237,27.1428]]){
  const response=await attempt(lat,lng);assert.equal(response.status,201);const data=await response.json();assert.equal(data.point.lat,lat);assert.equal(data.point.lng,lng);
 }
});
test('coordinates outside Turkey are rejected',async()=>{
 const response=await attempt(48.8566,2.3522);assert.equal(response.status,400);
});

test('public reports only use a profile name explicitly supplied with the report', async () => {
 const anonymous = await attempt(39.9334, 32.8597, '');
 assert.equal(anonymous.status, 201);
 assert.equal((await anonymous.json()).point.displayName, 'ROTAPARK kullanıcısı');
 const named = await attempt(39.9334, 32.8597, 'Park gönüllüsü');
 assert.equal(named.status, 201);
 assert.equal((await named.json()).point.displayName, 'Park gönüllüsü');
});

test('only the authenticated owner may delete an account-owned street report', async () => {
 const id = '12345678-9abc-def0-1234-56789abcdef0';
 const ownerToken = 'a'.repeat(64);
 const ownerTokenHash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ownerToken))), byte => byte.toString(16).padStart(2, '0')).join('');
 const deleted = [];
 const store = {
  get: async key => key === 'community:street:' + id ? {ownerId: 'test-owner', ownerTokenHash} : null,
  delete: async key => deleted.push(key),
 };
 const attemptDelete = token => onRequestDelete({
  env: {...env, ISPARK_SNAPSHOTS: store},
  request: new Request('https://rotapark.test/api/community-parking', {
   method: 'DELETE', headers: {Authorization: 'Bearer ' + token}, body: JSON.stringify({id, ownerToken}),
  }),
 });
 const previousFetch = globalThis.fetch;
 globalThis.fetch = async (_url, {headers}) => Response.json({id: headers.Authorization.slice(7)});
 try {
  assert.equal((await attemptDelete('test-other-user')).status, 403);
  assert.deepEqual(deleted, []);
  assert.equal((await attemptDelete('test-owner')).status, 200);
  assert.deepEqual(deleted, ['community:street:' + id]);
 } finally {
  globalThis.fetch = previousFetch;
 }
});

test('account hourly quota applies across IP addresses',async()=>{
 const previousFetch=globalThis.fetch;
 const values=new Map();
 const localEnv={...env,ISPARK_SNAPSHOTS:{get:async key=>values.get(key)??null,put:async(key,value)=>values.set(key,value)}};
 globalThis.fetch=async url=>Response.json(url.includes('/auth/v1/user')?{id:'quota-test-user'}:false);
 try{
  for(let i=0;i<6;i++){
   const request=new Request('https://rotapark.test/api/community-parking',{method:'POST',headers:{Authorization:'Bearer test-session','CF-Connecting-IP':'192.0.2.'+(i+1)},body:JSON.stringify({lat:39.9334,lng:32.8597,type:'space',ownerToken:'a'.repeat(64)})});
   const result=await onRequestPost({request,env:localEnv});
   assert.equal(result.status,i<5?201:429);
  }
  assert.equal(values.get('community:hour:user:quota-test-user'),'5');
 }finally{globalThis.fetch=previousFetch}
});

test('listing preserves legacy reports and skips older ranked values',async()=>{
 const now=Date.now(),reads=[];
 const entries=Array.from({length:300},(_,i)=>({name:'p'+i,metadata:{createdAt:now-i}}));
 entries.push({name:'legacy'});
 const kv={list:async()=>({keys:entries,list_complete:true}),get:async name=>{reads.push(name);return {id:name,lat:39,lng:32,createdAt:name==='legacy'?now+1:now-Number(name.slice(1)),expiresAt:now+10000,ownerId:'private',ownerTokenHash:'private'}}};
 const response=await onRequestGet({request:new Request('https://example.test/api/community-parking'),env:{ISPARK_SNAPSHOTS:kv}});
 assert.equal(response.status,200);const {points}=await response.json();assert.equal(points.length,150);assert.equal(points[0].id,'legacy');assert.equal(points[149].id,'p148');assert.equal(reads.length,151);assert.equal(points[0].ownerId,undefined);assert.equal(points[0].ownerTokenHash,undefined);
});

test('atomic quota uses one conditional insert and denies when no row inserted',async()=>{
 const statements=[];
 const db={prepare:sql=>({bind:(...args)=>({run:async()=>{statements.push({sql,args});return {success:true,meta:{changes:0}}}})})};
 assert.equal(await reserveCommunityQuota(db,'private-account',3600001),false);
 assert.equal(statements.length,2);
 assert.match(statements[1].sql,/INSERT INTO .* SELECT .* WHERE \(SELECT COUNT\(\*\)/);
 assert.match(statements[1].args[0],/^[a-f0-9]{64}$/);
 assert.equal(statements[1].args[0],statements[1].args[2]);
});
