// Per-IP fixed-window rate limit backed by the Cache API. Fails open so a
// cache outage never blocks legitimate walking directions.
const RATE_LIMIT=60,RATE_WINDOW_MS=60000;
const rateLimited=async request=>{
 try{
  if(typeof caches==='undefined'||!caches.default)return false;
  const ip=request.headers.get('CF-Connecting-IP')||'unknown';
  const slot=Math.floor(Date.now()/RATE_WINDOW_MS);
  const key=new Request('https://rotapark.internal/__ratelimit/walking-route/'+encodeURIComponent(ip)+'/'+slot);
  const cache=caches.default,hit=await cache.match(key);
  const count=(hit?Number(await hit.text()):0)||0,next=count+1;
  await cache.put(key,new Response(String(next),{headers:{'Cache-Control':'public, max-age=120'}}));
  return next>RATE_LIMIT;
 }catch{return false}
};

export async function onRequestGet({request}){
 if(await rateLimited(request))return Response.json({error:'Çok fazla istek. Lütfen biraz bekleyin.'},{status:429,headers:{'Cache-Control':'no-store','Retry-After':'60'}});
 const u=new URL(request.url);const a=Number(u.searchParams.get('lat1')),b=Number(u.searchParams.get('lng1')),c=Number(u.searchParams.get('lat2')),d=Number(u.searchParams.get('lng2'));
 if(![a,b,c,d].every(Number.isFinite)||Math.abs(a)>90||Math.abs(c)>90||Math.abs(b)>180||Math.abs(d)>180)return Response.json({error:'Geçersiz koordinat'},{status:400});
 const payload={locations:[{lat:a,lon:b},{lat:c,lon:d}],costing:'pedestrian',directions_options:{units:'kilometers'}};
 try{
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);
  let upstream;
  try{upstream=await fetch('https://valhalla1.openstreetmap.de/route?json='+encodeURIComponent(JSON.stringify(payload)),{signal:controller.signal,headers:{Accept:'application/json'}})}finally{clearTimeout(timer)}
  const body=await upstream.text();
  return new Response(body,{status:upstream.status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:'Yaya rota sunucusuna ulaşılamadı',detail:String(e.message||e).slice(0,100)},{status:502})}
}
