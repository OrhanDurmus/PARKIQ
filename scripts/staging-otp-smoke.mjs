import assert from 'node:assert/strict';
const base='https://rotapark-staging.pages.dev/api/otp-preflight';
async function check(body,status){const r=await fetch(base,{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://localhost'},body,redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(r.status,status);assert.match(r.headers.get('Cache-Control')||'',/no-store/);return r.json();}
await check('{',400);
await check(JSON.stringify({email:'invalid'}),400);
await check(JSON.stringify({email:'x'.repeat(2100)}),413);
const email='synthetic-otp-'+crypto.randomUUID()+'@example.invalid';
for(let i=0;i<5;i++){const b=await check(JSON.stringify({email}),200);assert.equal(b.ok,true);assert.equal(b.blocked,false);}
const denied=await check(JSON.stringify({email}),429);assert.equal(denied.error,'rate_limited');
console.log('STAGING OTP: 9 HTTP checks passed; no OTP sent or real account used.');
