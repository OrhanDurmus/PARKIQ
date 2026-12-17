// Only keys belonging to the already-verified fixture may be touched.
export async function eraseCommunityFixture(kv,uid){
 if(typeof uid!=='string'||!(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/).test(uid))throw Error('fixture');
 if(!kv)throw Error('missing KV');
 if(await kv.get('community:user:blocked:'+uid)!==null)throw Error('review');
 const keys=new Set(['community:user:seen:'+uid]);
 const prefix='community:user:history:'+uid+':';
 let cursor,pages=0;
 do{
 if(++pages>16)throw Error('KV limit');
 const page=await kv.list({prefix,cursor});
 for(const {name} of page.keys){
 if(!name.startsWith(prefix)||!name.slice(prefix.length).match(/^[a-f0-9-]{36}$/i))throw Error();
 keys.add(name);
 if(keys.size>500)throw Error('KV limit');
 const street='community:street:'+name.slice(prefix.length);
 if((await kv.get(street,'json'))?.ownerId===uid)keys.add(street);
 }
 cursor=page.list_complete?null:page.cursor;
 if(!page.list_complete&&!cursor)throw Error();
 }while(cursor);
 for(const k of [...keys].sort((a,b)=>Number(a.startsWith(prefix))-Number(b.startsWith(prefix)))){
 await kv.delete(k);
 if(await kv.get(k)!==null)throw Error();
 }
 if((await kv.list({prefix,limit:1})).keys.length)throw Error('pending KV');

 return true;
}
