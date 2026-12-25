const base='https://rotapark-staging.pages.dev/api/community-parking';
async function check(method,origin,status,error){
 const response=await fetch(base,{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{...(origin?{Origin:origin}:{}),...(method==='POST'?{'Content-Type':'application/json'}:{})},...(method==='POST'?{body:'null'}:{})});
 const body=await response.json();
 console.log(method,origin||'no origin',response.status,body.error||'ok');
 if(response.status!==status||(error?body.error!==error:body.ok!==true||!Array.isArray(body.points)))throw Error('Unexpected API result');
 if(origin==='https://localhost'&&response.headers.get('access-control-allow-origin')!==origin)throw Error('Missing native CORS');
 if(!error&&body.points.some(p=>'ownerId' in p||'ownerTokenHash' in p))throw Error('Private fields exposed');
}
await check('GET',null,403,'native_origin_denied');
await check('POST','https://localhost',403,'native_staging_read_only');
// Sample across two complete two-minute erasure synchronization periods.
// Do not suppress any 503: count it, then continue gathering timing evidence.
const start=Date.now();
const counts={ok:0,gateClosed:0,other:0};
while(Date.now()-start<250000){
 const at=new Date().toISOString();
 try{
  const r=await fetch(base,{headers:{Origin:'https://localhost'},redirect:'manual',signal:AbortSignal.timeout(10000)});
  const b=await r.json();
  if(r.status===200&&b.ok===true&&Array.isArray(b.points)&&!b.points.some(p=>'ownerId' in p||'ownerTokenHash' in p)&&r.headers.get('access-control-allow-origin')==='https://localhost'){counts.ok++;console.log(at,'200 ok');}
  else if(r.status===503&&b.error==='preview_erasure_unverified'){counts.gateClosed++;console.log(at,'503 preview_erasure_unverified');}
  else{counts.other++;console.log(at,'unexpected response',r.status);}
 }catch{counts.other++;console.log(at,'transport or parsing failure');}
 await new Promise(resolve=>setTimeout(resolve,5000));
}
console.log('STAGING_API_SAMPLE',JSON.stringify(counts));
if(!counts.ok||counts.gateClosed||counts.other)throw Error('Intermittent or persistent API failure detected');
