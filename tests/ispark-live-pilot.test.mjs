import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readMeasurement,onRequestGet} from '../functions/api/ispark-live-pilot.js';
const now=Date.parse('2026-12-28T13:37:00Z');
const row={parkID:2338,parkName:'19 Mayıs Açık',lat:'41.0563',lng:'28.9941',capacity:65,emptyCapacity:27,updateDate:'28.12.2026 16:35:01'};
test('empty and occupied counts use the source time in Istanbul, not request time',()=>{
 assert.deepEqual(readMeasurement([row],'2338',now),{id:'2338',capacity:65,free:27,occupied:38,percent:58,updatedAt:'2026-12-28T13:35:01.000Z'});
 assert.equal(readMeasurement([{...row,emptyCapacity:0}],'2338',now).percent,100);
});
test('rejects stale, future, impossible, closed and misidentified records',()=>{
 for(const r of [{updateDate:'28.12.2026 16:22:00'},{updateDate:'28.12.2026 16:38:00'},{updateDate:'31.11.2026 16:35:00'},{updateDate:undefined},{lat:41.06},{emptyCapacity:-1},{emptyCapacity:66},{emptyCapacity:null},{capacity:0},{isOpen:0},{parkID:2339}]){
  assert.equal(readMeasurement([{...row,...r}],'2338',now),null);
 }
 assert.equal(readMeasurement([row,row],'2338',now),null);
});
test('production host and unknown IDs never contact upstream; pilot reports failure without numbers',async t=>{
 const fetch=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:503}));
 const get=(host,id)=>onRequestGet({request:new Request('https://'+host+'/api/ispark-live-pilot?id='+id)});
 assert.equal((await get('beta.rotapark.com.tr','2338')).status,404);
 assert.equal((await get('otopark-test.rotapark.com.tr','99999')).status,404);
 assert.equal(fetch.mock.calls.length,0);
 const res=await get('otopark-test.rotapark.com.tr','2338');
 assert.equal(res.status,503);
 assert.match(res.headers.get('Server-Timing'),/upstream_http_503/);
 assert.deepEqual(await res.json(),{occupancy:null});
});

test('uses Pages-compatible redirect rejection without following a Location',async t=>{
 const fetch=t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(url,'https://api.ibb.gov.tr/ispark/ParkDetay?id=2338');
  assert.equal(init.redirect,'manual');
  return new Response(null,{status:302,headers:{Location:'https://example.com/'}});
 });
 const res=await onRequestGet({request:new Request('https://otopark-test.rotapark.com.tr/api/ispark-live-pilot?id=2338')});
 assert.equal(fetch.mock.calls.length,1);
 assert.equal(res.status,503);
 assert.match(res.headers.get('Server-Timing'),/upstream_http_302/);
 assert.deepEqual(await res.json(),{occupancy:null});
});

test('preview serves a valid source measurement without prices or guesses',async t=>{
 t.mock.method(Date,'now',()=>now);
 t.mock.method(globalThis,'fetch',async()=>Response.json([row]));
 const res=await onRequestGet({request:new Request('https://otopark-test.rotapark.com.tr/api/ispark-live-pilot?id=2338')});
 assert.equal(res.status,200);
 assert.deepEqual(await res.json(),{occupancy:readMeasurement([row],'2338',now)});
});

test('browser fetch is direct, omits credentials and referrer, and shows only fresh records',async t=>{
 const {fetchBrowserOccupancy}=await import('../src/ispark-live-pilot.js');
 let current=now;
 t.mock.method(Date,'now',()=>current);
 const request=t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(url,'https://api.ibb.gov.tr/ispark/ParkDetay?id=2338');
  assert.equal(init.mode,'cors');
  assert.equal(init.credentials,'omit');
  assert.equal(init.referrerPolicy,'no-referrer');
  assert.equal(init.redirect,'error');
  return Response.json([row]);
 });
 assert.equal(await fetchBrowserOccupancy('999'),null);
 const [first,second]=await Promise.all([fetchBrowserOccupancy('2338'),fetchBrowserOccupancy('2338')]);
 assert.equal(first.free,27);
 assert.deepEqual(second,first);
 assert.equal(request.mock.calls.length,1);
 current+=900000;
 assert.equal(await fetchBrowserOccupancy('2338'),null);
 assert.equal(request.mock.calls.length,2);
});
