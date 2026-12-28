import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {normalizeIsparkDetail, onRequestGet} from '../functions/api/ispark-detail.js';

const row = {parkID: 2338, parkName: '19 Mayıs Açık', lat: '41.0563', lng: '28.9941', capacity: 65, emptyCapacity: 23, updateDate: '27.12.2026 22:20:02', tariff: '0-1 Saat : 140,00;Tam Gün : 450,00'};
const stamp = Date.parse('2026-12-27T19:20:02Z');
const normalize = (record, now = stamp + 10000) => normalizeIsparkDetail([record], '2338', now);

test('reads time bands and a fresh İBB measurement using Istanbul local time', () => {
  assert.deepEqual(normalize(row).tariff, [{label: '0–1 Saat', amount: 140}, {label: 'Tam Gün', amount: 450}]);
  assert.deepEqual(normalize(row).occupancy, {capacity: 65, free: 23, occupied: 42, updatedAt: '2026-12-27T19:20:02.000Z'});
  assert.equal(normalize({...row, emptyCapacity: 0}).occupancy.free, 0);
});

test('stale, future, impossible, or closed data keeps price but never shows availability', () => {
  for (const o of [
    normalize(row, stamp+900000), normalize(row, stamp-1), normalize({...row, updateDate: ''}),
    normalize({...row, updateDate: '31.11.2026 22:20:02'}), normalize({...row, emptyCapacity: 66}),
    normalize({...row, emptyCapacity: null}), normalize({...row, isOpen: 0})
  ]) { assert.equal(o.tariff.length, 2); assert.equal(o.occupancy, null); }
  for (const o of [normalize({...row, parkID: 0}), normalize({...row, lat: '0'}), normalize({...row, tariff: 'Tam Gün: 1,00;Tam Gün: 2,00'})]) assert.equal(o, null);
});

test('route validates IDs, coalesces requests, and reports source failure without numbers', async t => {
  t.mock.method(Date, 'now', () => stamp+10000);
  let calls=0;
  t.mock.method(globalThis, 'fetch', async url => {
    calls++;
    assert.match(url, /^https:\/\/api\.ibb\.gov\.tr\/ispark\/ParkDetay\?id=\d+$/);
    if (url.endsWith('2338')) return Response.json([row]);
    return new Response(null,{status:503});
  });
  const req=id=>onRequestGet({request:new Request('https://preview.test/api/ispark-detail?id='+id)});
  assert.equal((await req('2338&id=33')).status,400);
  const results=await Promise.all([req('2338'),req('2338')]);
  assert.equal(calls,1);
  assert.equal((await results[0].json()).occupancy.free,23);
  const missing=await req('2340');
  assert.equal(missing.status,503);
  assert.deepEqual(await missing.json(),{error:'source_unavailable'});
});

test('official dated tariff is rendered without an occupancy request or a misleading fee', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const asset=readFileSync(new URL('../data/ispark-tariffs.js',import.meta.url),'utf8');
  const code=html.match(/function isparkTariffSnapshot\([\s\S]*?\n}\n(?=function showDetails)/)[0];
  assert.match(html,/src="\/data\/ispark-tariffs.js"/);
  assert.match(html,/officialSnapshot=isparkTariffSnapshot\(p\);const isparkDetail=appendOfficialIsparkDetail\(root,p,officialSnapshot\)/);
  assert.match(html,/officialSnapshot\?null:'💳 Ücret:/);
  const el=()=>({children:[],appendChild(x){this.children.push(x)}});
  const render=(overrides={})=>{
    const root=el();
    const p={lat:41.0563,lng:28.9941,isparkParkID:2338,...overrides};
    runInNewContext(asset+code+'; appendOfficialIsparkDetail(root,p)',{
      root,p,document:{createElement:el},isOfficialIspark:()=>true,
      dist: (a,b)=>Math.hypot(a.lat-b.lat,a.lng-b.lng)*110000,
      fetch(){throw new Error('Dated price / unknown occupancy must not call the live API')}
    });
    return root.children;
  };
  const [availability,price]=render();
  assert.equal(availability.textContent,'⚪ Doluluk bilinmiyor');
  assert.match(price.children[0].textContent,/0–1 Saat 140 TL.*Tam Gün 450 TL/);
  assert.match(price.children[1].textContent,/1–2 Saat 180 TL/);
  assert.match(price.children[2].textContent,/\d{2}\.\d{2}\.\d{4} tarihinde kontrol edildi/);
  assert.equal(price.children[2].href,'https://api.ibb.gov.tr/ispark/ParkDetay?id=2338');
  assert.equal(render({lat:41.1}).length,1);
  assert.equal(render({isparkParkID:'99999999'}).length,1);
  assert.equal(render({verifiedBusiness:true}).length,0);
});

test('published tariff snapshot contains only matched official IDs and no occupancy', () => {
  const asset=readFileSync(new URL('../data/ispark-tariffs.js',import.meta.url),'utf8');
  const catalog=JSON.parse(readFileSync(new URL('../data/parking-ispark.json',import.meta.url),'utf8'));
  const sandbox={};
  runInNewContext(asset,sandbox);
  const snapshot=sandbox.rotaparkIsparkTariffs;
  assert.match(snapshot.checkedOn,/^\d{4}-\d{2}-\d{2}$/);
  assert.equal(snapshot.source,'https://api.ibb.gov.tr/ispark/ParkDetay');
  assert.ok(Object.keys(snapshot.tariffs).length>1);
  for(const [id,entry] of Object.entries(snapshot.tariffs)){
    const point=catalog.points.find(point=>point.isparkParkID===id);
    assert.ok(point);
    assert.ok(Math.hypot(point.lat-entry.lat,point.lng-entry.lng)*111195<101);
    assert.deepEqual(Object.keys(entry).sort(),['lat','lng','rates']);
    for(const rate of entry.rates){
      assert.match(rate.label,/^(?:\d{1,2}–\d{1,2} Saat|Tam Gün)$/i);
      assert.ok(Number.isFinite(rate.amount)&&rate.amount>=0);
    }
  }
});

test('only the dedicated test host logs bounded failure stages without changing the response', async t => {
  const log=t.mock.method(console,'info',()=>{});
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.endsWith('1001'))throw new DOMException('private upstream message','TimeoutError');
    if(url.endsWith('1002'))return new Response('private upstream body',{status:403});
    if(url.endsWith('1003'))return new Response('private upstream body');
    if(url.endsWith('1004'))throw new TypeError('private network error');
    return Response.json([row]);
  });
  const call=(id,host='otopark-test.rotapark.com.tr')=>onRequestGet({
    request:new Request('https://'+host+'/api/ispark-detail?id='+id)
  });
  for(const id of ['1001','1002','1003','1004']){
    const response=await call(id);
    assert.equal(response.status,503);
    assert.deepEqual(await response.json(),{error:'source_unavailable'});
  }
  assert.equal((await call('1005')).status,404);
  assert.equal((await call('2338')).status,200);
  assert.equal((await call('1001','www.rotapark.com.tr')).status,503);
  const results=log.mock.calls.map(call=>call.arguments[1]);
  assert.deepEqual(results.map(({stage,reason,upstreamStatus})=>[stage,reason,upstreamStatus]),[
    ['connect','timeout',null],['http','upstream_http_error',403],
    ['parse','invalid_json',200],['connect','network_error',null],
    ['validate','unverified_facility',200],['validate','ok',200]
  ]);
  assert.ok(results.every(x=>Number.isFinite(x.elapsedMs)));
  assert.doesNotMatch(JSON.stringify(results),/private|2338|https|otopark\.com/);
});
