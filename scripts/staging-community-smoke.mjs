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
await check('GET','https://localhost',200);
