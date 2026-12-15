import { checkFounderSession } from './staff-permissions.mjs';

const TEAM='plain-feather-2800.cloudflareaccess.com';
const STAGING_PREVIEW_HOST='staging-rotapark-unified.rotapark-staging.pages.dev';
// Public application identifier advertised by this Preview's Access login.
const STAGING_PREVIEW_AUDIENCE='5a9dd27933fd2a539707df57e5df8111acdece13ebfd02af05ea48286b7cd874';
const decode64=v=>{const b=atob(v.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function accessEmail(request,env,fetcher){
 const url=new URL(request.url);
 if(!['GET', 'HEAD'].includes(request.method)&&request.headers.get('Origin')!==url.origin)return null;
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token)return null;
 const parts=token.split('.');if(parts.length!==3)return null;
 let header,claims;
 try{header=JSON.parse(new TextDecoder().decode(decode64(parts[0])));claims=JSON.parse(new TextDecoder().decode(decode64(parts[1])))}catch{return null}
 if(header?.alg!=='RS256'||typeof header.kid!=='string'||!header.kid||claims?.iss!=='https://'+TEAM||!Number.isFinite(claims.exp)||claims.exp<=Date.now()/1000||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>Date.now()/1000)))return null;
 const audience=url.hostname===STAGING_PREVIEW_HOST?STAGING_PREVIEW_AUDIENCE:env.ACCESS_ADMIN_AUD;
 if(audience&&!(Array.isArray(claims.aud)?claims.aud:[claims.aud]).includes(audience))return null;
 const permitted=String(env.ACCESS_ADMIN_EMAILS||'o.durmus1903@gmail.com').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
 if(!permitted.includes(typeof claims.email==='string'?claims.email.trim().toLowerCase():''))return null;
 try{
  const response=await fetcher('https://'+TEAM+'/cdn-cgi/access/certs',{signal:AbortSignal.timeout(6000),cf:{cacheTtl:300,cacheEverything:true}});
  if(!response.ok)return null;
  const certs=await response.json();
  const jwk=(certs.keys||[]).find(k=>k.kid===header.kid&&k.kty==='RSA');
  if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const signed=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode64(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1]));
  return signed?claims.email.trim().toLowerCase():null;
 }catch{return null}
}

export async function verifiedAdmin(request, env, fetcher = fetch) {
  const email = await accessEmail(request, env, fetcher);
  if (!email) return null;
  const founder = await checkFounderSession(request, env, fetcher);
  if (!founder.ok || typeof founder.user.email !== 'string' || founder.user.email.trim().toLowerCase() !== email) return null;
  return { userId: founder.user.id };
}
