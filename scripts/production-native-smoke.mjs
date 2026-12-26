import assert from 'node:assert/strict';
const base='https://api.rotapark.com.tr';
async function check(path,method,headers,status){const r=await fetch(base+path,{method,headers,redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(r.status,status,path+' '+method);return r;}
const origin={Origin:'https://localhost'};
const pre=await check('/api/auth-config','OPTIONS',{...origin,'Access-Control-Request-Method':'GET'},204);
assert.equal(pre.headers.get('Access-Control-Allow-Origin'),origin.Origin);
const denied=await check('/api/auth-config','GET',{Origin:'https://example.invalid'},403);assert.equal(denied.headers.get('Access-Control-Allow-Origin'),null);
await check('/api/admin/issue-access','GET',origin,403);
await check('/api/auth-config','POST',origin,405);
await check('/api/auth-config','GET',{...origin,Authorization:'Bearer synthetic-invalid'},403);
const config=await check('/api/auth-config','GET',origin,200);
assert.equal(config.headers.get('Access-Control-Allow-Origin'),origin.Origin);
assert.match(config.headers.get('Content-Type'),/application\/json/);
const body=await config.json();assert.ok(JSON.stringify(body).includes('ipnvolosinwseweiqiji.supabase.co'));assert.ok(!JSON.stringify(body).includes('dwlphvkcmvuroljxcdnq'));
console.log('Production native gateway: six read-only/negative HTTPS checks passed; production auth origin verified.');
