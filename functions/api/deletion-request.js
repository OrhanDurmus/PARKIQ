import {previewErasureHeaders} from '../_lib/preview-erasure-headers.mjs';
import {previewHost} from '../_lib/preview-erasure-gate.mjs';
const project='https://dwlphvkcmvuroljxcdnq.supabase.co';
const json=(body,status)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','CDN-Cache-Control':'no-store'}});
async function handle({request,env,data},method,fetcher=(input,init)=>fetch(input,init)){
 const url=new URL(request.url);
 if(url.hostname!==previewHost||url.protocol!=='https:'||String(env.SUPABASE_URL||'').replace(/\/$/,'')!==project||
    (method==='POST'&&request.headers.get('Origin')!==url.origin))return json({error:{code:'403'}},403);
 const auth=request.headers.get('Authorization');
 if(!/^Bearer [^\s]+$/.test(auth||''))return json({error:{code:'401'}},401);
 try{
  const rpc=method==='POST'?'rotapark_request_account_deletion':'rotapark_deletion_status';
  const response=await fetcher(project+'/rest/v1/rpc/'+rpc,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(5000),
   headers:{Authorization:auth,apikey:env.SUPABASE_ANON_KEY,'Content-Type':'application/json',...await previewErasureHeaders(request,env,data)},body:'{}'});
  // Never follow or relay redirects with authenticated erasure proof headers.
  if(response.status<200||(response.status>=300&&response.status<400))return json({error:{code:'unavailable'}},503);
  const body=await response.json();
  if(response.ok)return json({data:body},200);
  if(body?.code==='P0001')return json({error:{code:'P0001'}},429);
  if([401,403].includes(response.status))return json({error:{code:String(response.status)}},response.status);
  return json({error:{code:'unavailable'}},503);
 }catch{return json({error:{code:'unavailable'}},503)}
}
export function onRequestGet(ctx){return handle(ctx,'GET');}
export function onRequestPost(ctx){return handle(ctx,'POST');}
