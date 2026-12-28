import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {normalizeIsparkTariff} from '../scripts/lib/ispark-tariff.mjs';

const row = {parkID: 2338, parkName: '19 Mayıs Açık', lat: '41.0563', lng: '28.9941', capacity: 65, emptyCapacity: 23, updateDate: '27.12.2026 22:20:02', tariff: '0-1 Saat : 140,00;Tam Gün : 450,00'};
const normalize = record => normalizeIsparkTariff([record], '2338');

test('tariff import validates facility data and never imports occupancy', () => {
  const result = normalize(row);
  assert.deepEqual(result, {id: '2338', lat: 41.0563, lng: 28.9941,
    tariff: [{label: '0–1 Saat', amount: 140}, {label: 'Tam Gün', amount: 450}]});
  assert.deepEqual(normalize({...row, emptyCapacity: 9999, updateDate: '', isOpen: 0}), result);
  assert.equal(normalize({...row, parkID: 0}), null);
  assert.equal(normalize({...row, lat: '0'}), null);
  assert.equal(normalize({...row, tariff: 'Tam Gün: 1,00;Tam Gün: 2,00'}), null);
});

test('official dated tariff is rendered without an occupancy request or a misleading fee', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const asset=readFileSync(new URL('../data/ispark-tariffs.js',import.meta.url),'utf8');
  const code=html.match(/function isparkTariffSnapshot\([\s\S]*?\n}\n(?=function showDetails)/)[0];
  assert.doesNotMatch(html,/\/api\/ispark-detail/);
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
