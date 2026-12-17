import assert from 'node:assert/strict';
import {generateKeyPairSync, sign} from 'node:crypto';
import {preview} from '../../functions/_lib/shield389.mjs';

export const origin='https://'+preview;
const project='https://dwlphvkcmvuroljxcdnq.supabase.co';
const team='https://plain-feather-2800.cloudflareaccess.com';
const audience='5a9dd27933fd2a539707df57e5df8111acdece13ebfd02af05ea48286b7cd874';
const email='founder@example.invalid', jwt='fixture-session', kid='fixture-key';
export const actor='e9bf5296-394b-46fc-87ad-dc05f054eb04';
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
export const env={SUPABASE_URL:project,SUPABASE_ANON_KEY:'sb_publishable_test',SUPABASE_SERVICE_ROLE_KEY:'sb_secret_fixture',ACCESS_ADMIN_EMAILS:email};

export function previewRequest(path,method,body,{authenticated=true,headers={},target=origin}={}){
  const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  const claims=encode({alg:'RS256',kid})+'.'+encode({iss:team,aud:[audience],email,exp:Math.floor(Date.now()/1000)+60});
  return new Request(target+path,{method,headers:{Origin:target,
    ...(authenticated?{Authorization:'Bearer '+jwt,'Cf-Access-Jwt-Assertion':claims+'.'+sign('RSA-SHA256',Buffer.from(claims),privateKey).toString('base64url')}:{}),
    'Content-Type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
}

export function mockPreviewShield(t,{permission=()=>true,founder=true,unavailable=false}={}){
 const phases=[],receipts=new Map();
 t.mock.method(globalThis,'fetch',async(input,init)=>{
  const url=new URL(input);
  if(url.href===team+'/cdn-cgi/access/certs')return Response.json({keys:[{...publicKey.export({format:'jwk'}),kid}]});
  assert.equal(url.origin,project);
  if(url.pathname==='/auth/v1/user')return Response.json({id:actor,email});
  if(url.pathname==='/rest/v1/rpc/rotapark_admin_is_founder')return Response.json(founder);
  if(url.pathname==='/rest/v1/rpc/rotapark_staff_has_permission')return Response.json(permission(JSON.parse(init.body).p_permission));
  assert.ok(['/rest/v1/rp_preview_parking_389','/rest/v1/rp_preview_flash_389'].includes(url.pathname),'unexpected bridge route');
  assert.equal(init.headers.apikey,env.SUPABASE_SERVICE_ROLE_KEY);
  assert.equal(init.redirect,'manual');
  const {phase,actor:id,operation_id,fingerprint,payload}=JSON.parse(init.body);
  assert.equal(id,actor);
  assert.match(fingerprint,/^[a-f0-9]{64}$/);
  phases.push(phase);
  if(unavailable)return new Response(null,{status:503});
  let row=receipts.get(operation_id);
  if(row&&row.fingerprint!==fingerprint)return Response.json([{result:{state:'conflict'}}]);
  const found=!!row;
  if(!row){row={fingerprint,state:'running',started:Date.now()};receipts.set(operation_id,row);}
  let result;
  switch(phase){
    case 'admit':result=found?row:{state:'admitted'};break;
    case 'claim':result=row.state==='completed'?row:{...row,state:'claimed'};break;
    case 'plan':row.plan=payload;result={state:'saved'};break;
    case 'commit':case 'finish':case 'resolve':case 'missing':
      Object.assign(row,{state:'completed',status:phase==='missing'?404:200});result=row;break;
    case 'uncertain':row.state='uncertain';result=row;break;
    default:assert.fail('unexpected phase: '+phase);
  }
  return Response.json([{result}]);
 });
 return phases;
}
