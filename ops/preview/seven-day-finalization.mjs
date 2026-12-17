// Preview candidate only. No deployed timer or destructive adapter imports this module.
// The adapter must persist a server-verified, immutable intent before selecting it,
// atomically claim the ticket and recheck scope immediately before provider writes.
const sevenDays=7*24*60*60*1000;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const preview='dwlphvkcmvuroljxcdnq';
const int=x=>Number.isSafeInteger(x)&&x>0;
export function dueAt(firstVerifiedAt){
 if(!int(firstVerifiedAt)||!Number.isSafeInteger(firstVerifiedAt+sevenDays))throw new TypeError('verification_time');
 return firstVerifiedAt+sevenDays;
}
export async function inspectPreviewFinalization(candidates,{project,now}={}){
 if(project!==preview||!int(now)||!Array.isArray(candidates)||candidates.length>50)throw new Error('preview_scope');
 const seen=new Set(),out=[];
 for(const row of candidates){
  if(!row||typeof row.ticket!=='string'||!uuid.test(row.ticket)||seen.has(row.ticket))throw new Error('batch_integrity');
  seen.add(row.ticket);
  if(typeof row.userId!=='string'||!uuid.test(row.userId)||
     row.email!=='qa-delete-'+row.userId+'@example.invalid'||
     row.fixture!=='delete-preview-v1'||row.syntheticAutomation!==true||
     row.immutableIntentVerified!==true||!int(row.firstVerifiedAt)||row.firstVerifiedAt>now||
     row.cancelled!==false||row.hold!==false||row.state!=='pending')continue;
  const deadline=dueAt(row.firstVerifiedAt);
  out.push({ticket:row.ticket,deadline,state:now>=deadline?'overdue':'ready'});
 }
 return out;
}
export async function runPreviewFinalization({project,clock=Date.now,load,checkGate,claim,execute,verify,record,enabled=false}){
 if(project!==preview)throw new Error('preview_scope');
 if(typeof checkGate!=='function'||await checkGate()!==true)return {state:'closed',verified:0};
 const rows=await load();
 const plan=await inspectPreviewFinalization(rows,{project,now:clock()});
 if(!enabled)return {state:'dry_run',verified:0,ready:plan.length,overdue:plan.filter(x=>x.state==='overdue').length};
 // Never close a ticket based only on a successful call or the expiry of the target.
 // claim must reject concurrency and immutable-intent changes. A retry may only use
 // the same ticket; a provider-specific lease reconciles interrupted work.
 let verified=0,held=0;
 for(const item of plan){
  if(await checkGate()!==true)return {state:'closed',verified,held};
  const lease=await claim(item);
  if(!lease){held++;continue;}
  try{
   if(await execute(lease)!==true){held++;continue;}
   const p=await verify(lease);
   if(p?.ticket!==item.ticket||p.kvAbsent!==true||p.d1Finished!==true||
      p.authAbsent!==true||p.sessionsAbsent!==true||p.dependencyProof!==true){held++;continue;}
   if(await record(lease,p)!==true){held++;continue;}
   verified++;
  }catch{held++;}
 }
 return {state:held?'incomplete':'verified',verified,held};
}
