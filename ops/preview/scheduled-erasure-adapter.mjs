const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export async function runPreviewScheduledErasure({DB,KV,rpc,canStart,reserve,erase}){
 if(!DB||!KV)return 'disabled';
 const fresh=await canStart()===true;
 const job=await rpc('rp8_preview_lease',{p_new:fresh});
 if(job===null)return 'idle';
 if(![job.ticket,job.subject,job.lease].every(v=>typeof v==='string'&&uuid.test(v))||
    !['processing','auth_done'].includes(job.state))throw Error('job scope');
 const input={p_ticket:job.ticket,p_lease:job.lease};
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(job.subject));
 const digest=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
 const select=()=>DB.prepare('SELECT digest,finished FROM rp_preview_erasure_log WHERE receipt=?').bind(job.ticket).first();
 let row=await select();
 if(row&&row.digest!==digest)throw Error('receipt');
 if(job.state==='processing'){
  const email='qa-delete-'+job.subject+'@example.invalid';
  const dependencies=await DB.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name IN ('contact_support_requests','blocked_account_appeals')").all();
  if(!Array.isArray(dependencies?.results))throw Error('d1 dependency check');
  for(const {name} of dependencies.results){
   if(!['contact_support_requests','blocked_account_appeals'].includes(name)||
      await DB.prepare("SELECT 1 AS present FROM "+name+" WHERE lower(trim(email))=? LIMIT 1").bind(email).first())throw Error('d1 needs review');
  }
  const complete=await reserve(DB,job.subject,job.ticket);
  if(await erase(KV,job.subject)!==true)throw Error('kv');
  if(await rpc('rp8_preview_finish',input)!==true)throw Error('auth');
  await complete();
 }else if(!row?.finished){
  const complete=await reserve(DB,job.subject,job.ticket);
  await complete();
 }
 row=await select();
 if(!row?.finished||row.digest!==digest)throw Error('d1');
 if(await rpc('rp8_preview_ack',input)!==true)throw Error('ack');
 return 'completed';
}
