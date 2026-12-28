// Public İBB measurements for the staging pilot, strict facility and timestamp checks.
export const SOURCE = 'https://api.ibb.gov.tr/ispark/ParkDetay';
export const SITES = new Map([['2338', [41.0563, 28.9941]], ['1655', [40.9899, 29.0217]], ['1466', [40.8789, 29.2342]]]);
export const MAX_AGE = 15 * 60_000;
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

const pending = new Map();
const verified = new Map();

export async function fetchBrowserOccupancy(id) {
  if(!SITES.has(id))return null;
  const now=Date.now(), saved=verified.get(id);
  if(saved && now>=saved.fetchedAt && now-saved.fetchedAt<45_000 && now-Date.parse(saved.value.updatedAt)<MAX_AGE)return saved.value;
  if(pending.has(id))return pending.get(id);
  const promise=(async()=>{
    try{
      const response=await fetch(SOURCE+'?id='+id,{
        headers:{Accept:'application/json'}, mode:'cors', credentials:'omit',
        referrerPolicy:'no-referrer', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(8000)
      });
      if(!response.ok||Number(response.headers.get('content-length'))>32_768)return null;
      const value=readMeasurement(await response.json(),id);
      if(value)verified.set(id,{value,fetchedAt:Date.now()});
      return value;
    }catch{return null;}
  })();
  pending.set(id,promise);
  try{return await promise}finally{pending.delete(id)}
}
