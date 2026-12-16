import {onRequestPost,host,base} from '../functions/api/account-deletion.js';
import assert from 'node:assert/strict';
import test from 'node:test';
test('partial KV outage, stale listing, retry and foreign ownership',async t=>{
 const uid=crypto.randomUUID(),point=crypto.randomUUID(),foreign=crypto.randomUUID();
 const prefix='community:user:history:'+uid+':',street='community:street:';
 const data=new Map([[prefix+point,{}],[prefix+foreign,{}],[street+point,{ownerId:uid}],[street+foreign,{ownerId:'other'}],['community:user:seen:'+uid,{}]]);
 let fail=true,stale=true,confirmed=false,finished=false;
 const kv={get:async k=>data.get(k)??null,list:async({limit})=>({keys:limit&&stale?[{name:prefix+point}]:[...data.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true}),delete:async k=>{if(fail&&k===street+point)throw Error();data.delete(k)}};
 t.mock.method(globalThis,'fetch',async url=>{
 if(url.endsWith('/user'))return Response.json({id:uid,email:'qa-delete-'+uid+'@example.invalid',app_metadata:{rp_fixture:'delete-preview-v1'}});
 if(url.includes('request_account'))return Response.json('ticket');
 if(url.includes('confirm_kv'))confirmed=true;
 if(url.includes('finish_account')){assert.ok(confirmed);finished=true}
 return Response.json(true);
 });
 const origin='https://'+host;
 const run=()=>onRequestPost({env:{SUPABASE_URL:base,SUPABASE_SERVICE_ROLE_KEY:'mock',ISPARK_SNAPSHOTS:kv},request:new Request(origin,{method:'POST',headers:{Origin:origin,Authorization:'Bearer fixture'},body:JSON.stringify({confirm:'HESABIMI SİL'})})});
 assert.equal((await run()).status,503);assert.ok(data.has(prefix+point));assert.ok(!confirmed);
 fail=false;assert.equal((await run()).status,503);assert.ok(!finished);
 stale=false;assert.equal((await run()).status,200);assert.ok(finished);assert.deepEqual([...data.keys()],[street+foreign]);
});