// Initial production gateway: read-only public endpoints, no credentials or database bindings.
const origin='https://localhost';
const upstream='https://parkiq.pages.dev';
const allowed=new Set(['/api/auth-config','/api/parking','/api/ispark-status','/api/ispark-occupancy','/api/business-parking','/api/parking-exclusions']);
const headers=()=>new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'});
function reply(status,error,cors=false){const h=headers();if(cors)h.set('Access-Control-Allow-Origin',origin);return Response.json({ok:false,error},{status,headers:h});}
export async function handle(request,fetcher=fetch){
 const url=new URL(request.url);
 if(url.hostname!=='api.rotapark.com.tr')return reply(403,'host_denied');
 if(request.headers.get('Origin')!==origin)return reply(403,'origin_denied');
 if(!allowed.has(url.pathname))return reply(403,'route_denied',true);
 if(request.method==='OPTIONS'){
  if(request.headers.get('Access-Control-Request-Method')!=='GET')return reply(405,'method_denied',true);
  const requested=(request.headers.get('Access-Control-Request-Headers')||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
  if(requested.some(x=>!['accept','content-type'].includes(x)))return reply(403,'header_denied',true);
  const h=headers();h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Allow-Methods','GET');h.set('Access-Control-Allow-Headers','Accept, Content-Type');h.set('Access-Control-Max-Age','300');h.set('Vary','Origin, Access-Control-Request-Method, Access-Control-Request-Headers');return new Response(null,{status:204,headers:h});
 }
 if(request.method!=='GET')return reply(405,'method_denied',true);
 if(request.headers.has('Authorization')||request.headers.has('Cookie'))return reply(403,'credentials_denied',true);
 try{
  const target=new URL(upstream);target.pathname=url.pathname;target.search=url.search;
  const r=await fetcher(target,{method:'GET',headers:{Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(10000)});
  if(r.status>=300&&r.status<400||!/^application\/json(?:\s*;|\s*$)/i.test(r.headers.get('Content-Type')||''))return reply(502,'upstream_invalid',true);
  const h=headers();h.set('Access-Control-Allow-Origin',origin);h.set('Content-Type','application/json');return new Response(r.body,{status:r.status,headers:h});
 }catch{return reply(502,'upstream_unavailable',true);}
}
export default {fetch(request){return handle(request);}};
