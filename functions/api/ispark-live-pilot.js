// Read-only staging pilot. The source-measurement timestamp, never fetch time, determines freshness.
const HOSTS = new Set(['staging-ispark-live-pilot.rotapark-staging.pages.dev', 'otopark-test.rotapark.com.tr']);
import {SOURCE,SITES,MAX_AGE,readMeasurement} from '../../src/ispark-live-pilot.js';
export {readMeasurement};
const TIMEOUT = 12_000;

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
