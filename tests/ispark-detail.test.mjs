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

test('detail panel displays source time and fee together, drops stale or mismatched results', async () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const module=html.match(/function appendOfficialIsparkDetail\([\s\S]*?\n}\n(?=function showDetails)/)[0];
  assert.match(html,/function showDetails\(p\).*?appendOfficialIsparkDetail\(root,p\)/);
  const el=()=>({children:[],dataset:{},isConnected:true,append(...x){this.children.push(...x)},appendChild(x){this.append(x)},setAttribute(){}});
  const d=normalize(row);
  const render=async payload=>{
    const root=el(), fallback=el(), timers=[];
    root.querySelectorAll=()=>[fallback];
    const p={isparkParkID:2338};
    runInNewContext(module+'; appendOfficialIsparkDetail(root,p)',{
      root,p,document:{createElement:el},officialTariff:()=>null,isOfficialIspark:()=>true,dist:()=>20,
      Date:class extends Date{static now(){return stamp+10000}},
      AbortSignal,setTimeout:fn=>timers.push(fn),fetch:async()=>({ok:true,json:async()=>payload})
    });
    await new Promise(setImmediate);
    const [availability,price]=root.children[0].children;
    return {availability,price,fallback,timers};
  };
  const fresh=await render(d);
  assert.match(fresh.availability.textContent,/23 boş \/ 65 kapasite.*%65 dolu.*22:20/);
  assert.match(fresh.price.textContent,/Tam Gün 450 TL/);
  assert.equal(fresh.fallback.hidden,true);
  fresh.timers[0]();
  assert.match(fresh.availability.textContent,/Doluluk bilinmiyor/);
  const stale=await render({...d,occupancy:null});
  assert.match(stale.availability.textContent,/Doluluk bilinmiyor/);
  assert.match(stale.price.textContent,/450 TL/);
  const wrong=await render({...d,id:'3333'});
  assert.match(wrong.availability.textContent,/Doluluk bilinmiyor/);
  assert.equal(wrong.price.textContent,undefined);
});
