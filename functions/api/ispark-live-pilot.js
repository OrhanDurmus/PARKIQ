// Read-only staging pilot. The source-measurement timestamp, never fetch time, determines freshness.
const HOSTS = new Set(['staging-ispark-live-pilot.rotapark-staging.pages.dev', 'otopark-test.rotapark.com.tr']);
const SOURCE = 'https://api.ibb.gov.tr/ispark/ParkDetay';
const SITES = new Map([['2338', [41.0563, 28.9941]], ['1655', [40.9899, 29.0217]], ['1466', [40.8789, 29.2342]]]);
const MAX_AGE = 15 * 60_000;
const TIMEOUT = 12_000;
const asNumber = v => typeof v === 'number' || (typeof v === 'string' && /^\d+(?:\.\d+)?$/.test(v.trim())) ? Number(v) : NaN;

function measurementTime(value) {
  const m = /^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d):(\d\d)$/.exec(String(value ?? '').trim());
  if (!m) return NaN;
  const [, day, month, year, hour, minute, sec] = m;
  const local = `${year}-${month}-${day}T${hour}:${minute}:${sec}`;
  const stamp = Date.parse(local + '+03:00');
  return Number.isFinite(stamp) && new Date(stamp+10_800_000).toISOString().slice(0,19)===local ? stamp : NaN;
}

export function readMeasurement(payload,id,now=Date.now()) {
  const site = SITES.get(id);
  if(!site || !Array.isArray(payload) || payload.length!==1) return null;
  const item=payload[0];
  if(!item || String(item.parkID)!==id || typeof item.parkName!=='string' || !item.parkName.trim()) return null;
  const [lat,lng]=site, distance=Math.hypot((lat-asNumber(item.lat))*111195,(lng-asNumber(item.lng))*111195*Math.cos(lat*Math.PI/180));
  if(!(distance<=100) || [false,0,'0'].includes(item.isOpen)) return null;
  const capacity=asNumber(item.capacity), free=asNumber(item.emptyCapacity), stamp=measurementTime(item.updateDate);
  if(!Number.isSafeInteger(capacity)||capacity<=0||!Number.isSafeInteger(free)||free<0||free>capacity||!(now>=stamp && now-stamp<MAX_AGE)) return null;
  const occupied=capacity-free;
  return {id,capacity,free,occupied,percent:Math.round(occupied*100/capacity),updatedAt:new Date(stamp).toISOString()};
}

export async function onRequestGet({request,waitUntil}) {
  const url=new URL(request.url);
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  if(!HOSTS.has(url.hostname)) return Response.json({error:'not_found'},{status:404,headers});
  const id=url.searchParams.get('id');
  if(!SITES.has(id)||url.searchParams.getAll('id').length!==1) return Response.json({error:'pilot_facility_not_found'},{status:404,headers});
  const cache=globalThis.caches?.default, key=new Request(url.origin+url.pathname+'?id='+id+'&pilot=2');
  let stored;
  try{stored=await (await cache?.match(key))?.json();}catch{}
  const started=Date.now();
  let code='ok',result=null;
  if(stored){
    ({code,result}=stored);
  }else{
    const signal=AbortSignal.timeout(TIMEOUT);
    try {
      const response=await fetch(SOURCE+'?id='+id,{headers:{Accept:'application/json'},redirect:'manual',signal});
      if(!response.ok)code='upstream_http_'+response.status;
      else if(Number(response.headers.get('content-length'))>32_768)code='source_too_large';
      else{result=readMeasurement(await response.json(),id);if(!result)code='no_fresh_measurement';}
    }catch(error){code=signal.aborted||error?.name==='TimeoutError'?'timeout':error instanceof SyntaxError?'invalid_json':'network_error';}
    if(cache&&waitUntil)waitUntil(cache.put(key,Response.json({result,code},{headers:{'Cache-Control':'public, max-age='+(result?45:20)}})).catch(()=>{}));
  }
  const age=Date.now()-Date.parse(result?.updatedAt??'');
  if(result&&!(age>=0&&age<MAX_AGE)){result=null;code='no_fresh_measurement';}
  // Bounded diagnostics are exposed only on this test route; never includes raw source response.
  headers['Server-Timing']='ispark;dur='+Math.max(0,Date.now()-started)+';desc="'+code+'"';
  const available=Boolean(result);
  const status=available||code==='no_fresh_measurement'?200:503;
  return Response.json({occupancy:result??null},{status,headers});
}
