// The public native QA origin is not the Access-protected administrative site.
// Origin is only a CORS boundary, never an authentication credential.
import {previewHost,previewProject,readPreviewErasureProof,gateClosed} from './preview-erasure-gate.mjs';
export const nativeStagingHost='rotapark-staging.pages.dev';
export const nativeOrigin='https://localhost';
const publicReads=new Set(['/api/auth-config','/api/parking','/api/parking-exclusions','/api/ispark-status','/api/ispark-occupancy','/api/walking-route','/api/business-parking','/api/flash-message','/api/community-parking']);
const accountReads=new Set(['/api/member-access','/api/my-reports']);
const supportedHeaders=new Set(['authorization','content-type','accept']);
const fail=(status,error)=>Response.json({ok:false,error},{status,headers:{'Cache-Control':'private, no-store'}});
export function nativeStagingRequest(request){
 return new URL(request.url).origin==='https://'+nativeStagingHost;
}
function cors(response){
 const headers=new Headers(response.headers);
 headers.set('Access-Control-Allow-Origin',nativeOrigin);
 headers.set('Vary','Origin');
 headers.set('Cache-Control','private, no-store');
 headers.set('CDN-Cache-Control','no-store');
 headers.set('X-Robots-Tag','noindex, nofollow');
 headers.delete('Access-Control-Allow-Credentials');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export async function guardNativeStaging(ctx,options){
 const {request,env,data,next}=ctx;
 const url=new URL(request.url), path=url.pathname;
 if(!nativeStagingRequest(request))return next();
 const requestOrigin=request.headers.get('Origin');
 if(requestOrigin!==nativeOrigin){
  // Browser staff/account/legal workflows stay at the established protected origin.
  if(!requestOrigin&&request.method==='GET'&&!path.startsWith('/api/')){
   return Response.redirect('https://'+previewHost+path+url.search,302);
  }
  return fail(403,'native_origin_denied');
 }
 const preflight=request.method==='OPTIONS';
 const method=preflight?request.headers.get('Access-Control-Request-Method'):request.method;
 const role=path==='/api/preview-rpc'&&url.searchParams.getAll('name').length===1&&url.searchParams.get('name')==='rotapark_my_role'&&[...url.searchParams.keys()].length===1;
 const isPublic=method==='GET'&&publicReads.has(path);
 const isAccount=method==='GET'&&accountReads.has(path)||method==='POST'&&role;
 const isOtp=method==='POST'&&path==='/api/otp-preflight'&&!url.search&&!request.headers.has('Authorization')&&!request.headers.has('Cookie');
 if(!isPublic&&!isAccount&&!isOtp)return cors(fail(403,'native_staging_read_only'));
 if(String(env.SUPABASE_URL||'').replace(/\/$/,'')!==previewProject)return cors(gateClosed());
 if(preflight){
  const requested=(request.headers.get('Access-Control-Request-Headers')||'').toLowerCase().split(',').map(v=>v.trim()).filter(Boolean);
  if(requested.some(h=>!supportedHeaders.has(h)))return cors(fail(403,'native_header_denied'));
  return cors(new Response(null,{status:204,headers:{'Access-Control-Allow-Methods':method,'Access-Control-Allow-Headers':'Authorization, Content-Type, Accept','Access-Control-Max-Age':'60'}}));
 }
 if(isAccount&&!/^Bearer \S+$/.test(request.headers.get('Authorization')||''))return cors(fail(401,'login_required'));
 // Always check the actual D1 + Supabase checkpoint before touching isolated data,
 // including anonymous reads; a misbound staging environment must fail closed.
 let reason;
 const proofOptions={...options,onReject:value=>{reason=value;}};
 let proof=await readPreviewErasureProof(env,proofOptions);
 // A scheduled checkpoint refresh can briefly close the gate. Retry only
 // anonymous public reads and only for checkpoint failures; never bypass proof.
 if(!proof&&isPublic&&!request.headers.has('Authorization')&&['checkpoint_initial','checkpoint_changed_or_count'].includes(reason)){
  const sleep=options?.sleep??(ms=>new Promise(resolve=>setTimeout(resolve,ms)));
  for(const delay of [1000,2000]){
   await sleep(delay);
   reason=undefined;
   proof=await readPreviewErasureProof(env,proofOptions);
   if(proof||!['checkpoint_initial','checkpoint_changed_or_count'].includes(reason))break;
  }
 }
 if(!proof)return cors(gateClosed());
 if(data)data.previewErasureProof=proof;
 const response=await next();
 if(response.status>=300&&response.status<400)return cors(gateClosed());
 return cors(response);
}
