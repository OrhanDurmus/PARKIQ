import assert from 'node:assert/strict';
import {test} from 'node:test';
import {onRequestGet} from '../functions/api/ispark-occupancy.js';

test('İSPARK shares upstream work, serves last-good data without live flags, and backs off on failure',async t=>{
 const storage=new Map();
 let clock=+new Date();
 t.mock.method(Date,'now',()=>clock);
 // Use a real base timestamp and advance it to expire cache entries.
 const expiry=(maxAge)=>clock+Number(maxAge.match(/max-age=(\d+)/)[1])*1000;
 Object.defineProperty(globalThis,'caches',{configurable:true,value:{default:{
  async match(key){
   const entry=storage.get(key.url);
   return entry?.until>clock?entry.response.clone():undefined;
  },
  async put(key,response){storage.set(key.url,{until:expiry(response.headers.get('cache-control')),response:response.clone()});}
 }}});
 t.after(()=>delete globalThis.caches);
 let calls=0,down=false;
 let measuredAt=new Date(clock-14*60000-45000).toISOString();
 t.mock.method(globalThis,'fetch',async()=>{
  calls++;
  if(down)throw new DOMException('timeout','TimeoutError');
  return Response.json([
   {parkID:7,parkName:'Verified',lat:41,lng:29,capacity:5,emptyCapacity:3,lastUpdate:measuredAt},
   {parkID:8,parkName:'Unstamped',lat:41,lng:29,capacity:10,emptyCapacity:4}
  ]);
 });
 const request=new Request('https://staging.test/api/ispark-occupancy');
 const call=async(env={})=>(await onRequestGet({request,env})).json();
 const simultaneous=await Promise.all([call(),call(),call()]);
 assert.equal(calls,1);
 assert.deepEqual(simultaneous.map(d=>d.liveCount),[1,1,1]);
 assert.equal(simultaneous[0].points[1].verifiedLive,false);

 clock+=16000;
 assert.equal((await call()).liveCount,0);
 assert.equal(calls,1);
 clock+=45000;
 down=true;
 const fallback=await call();
 assert.equal(fallback.upstreamUnavailable,true);
 assert.equal(fallback.diagnostic.reason,'timeout');
 assert.equal(fallback.liveCount,0);
 assert.equal(fallback.points[0].freeSpaces,3);
 assert.equal(fallback.points[0].occupancyUpdatedAt,null);
 assert.equal((await call()).upstreamUnavailable,true);
 assert.equal(calls,2);

 clock+=24*60*60000;
 assert.equal((await call()).unavailable,true);
 assert.equal(calls,3);
 clock+=31000;
 down=false;
 measuredAt=new Date(clock).toISOString();
 assert.equal((await call()).liveCount,1);
 assert.equal(calls,4);
});

test('İSPARK status uses the in-process adapter and reports an honest source timeout', async t => {
 const {onRequestGet: status} = await import('../functions/api/ispark-status.js');
 const request = new Request('https://preview.test/api/ispark-status');
 const seen = [];
 t.mock.method(globalThis, 'fetch', async url => {
  seen.push(String(url));
  throw new DOMException('fixture timeout', 'TimeoutError');
 });
 const missing = await (await status({request, env:{}})).json();
 assert.deepEqual(seen, ['https://api.ibb.gov.tr/ispark/Park']);
 assert.equal(missing.status, 'unavailable');
 assert.equal(missing.upstreamUnavailable, true);
 assert.equal(missing.diagnostic.reason, 'timeout');
 assert.equal(missing.verifiedLiveCount, 0);
 assert.equal(missing.catalog, null);
 assert.match(missing.note, /ulaşılamadı/);
 const catalog = await (await status({request, env:{ASSETS:{fetch:async url => {
  assert.equal(url, 'https://preview.test/data/parking-ispark.json');
  return Response.json({retrievedOn:'2026-11-21',points:[{name:'Fixture',freeSpaces:2}]});
 }}}})).json();
 assert.equal(catalog.status, 'unavailable');
 assert.equal(catalog.parkingCount, 0);
 assert.equal(catalog.verifiedLiveCount, 0);
 assert.deepEqual(catalog.catalog, {parkingCount:1,retrievedOn:'2026-11-21'});
 const stored = await (await status({
  request, env:{ISPARK_SNAPSHOTS:{get:async()=>({
   receivedAt:new Date().toISOString(),
   points:[{name:'Fixture',freeSpaces:1,verifiedLive:true,occupancyUpdatedAt:new Date().toISOString()}]
  })}}
 })).json();
 assert.equal(stored.status, 'stored_snapshot');
 assert.equal(stored.parkingCount, 1);
 assert.equal(stored.verifiedLiveCount, 0);
 assert.equal(stored.catalog, null);
});

test('İSPARK uses the bounded source budget for headers and body, and diagnoses a body timeout', async t => {
 const signal = new AbortController();
 t.mock.method(AbortSignal, 'timeout', ms => {
  assert.equal(ms, 8000);
  return signal.signal;
 });
 t.mock.method(globalThis, 'fetch', async (_url, options) => {
  assert.equal(options.signal, signal.signal);
  return { ok:true, status:200, json:async () => {
   signal.abort();
   throw new DOMException('fixture timeout while reading body', 'AbortError');
  }};
 });
 const request = new Request('https://slow-preview.test/api/ispark-occupancy');
 const result = await (await onRequestGet({request,env:{}})).json();
 assert.equal(result.unavailable, true);
 assert.deepEqual(result.diagnostic, {stage:'parse',reason:'timeout',upstreamStatus:200,attempts:1});
});
