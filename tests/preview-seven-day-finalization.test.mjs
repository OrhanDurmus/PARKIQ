import test from 'node:test';
import assert from 'node:assert/strict';
import {dueAt,inspectPreviewFinalization,runPreviewFinalization} from '../ops/preview/seven-day-finalization.mjs';
const project='dwlphvkcmvuroljxcdnq',userId='2ae27155-acb9-4f7d-b0d0-c9e127ddbdaa',ticket='eb52f609-1ad6-4c60-b8c0-53dd423fb2f8',firstVerifiedAt=1797512700000;
const deadline=dueAt(firstVerifiedAt);
const fixture={ticket,userId,email:'qa-delete-'+userId+'@example.invalid',fixture:'delete-preview-v1',syntheticAutomation:true,immutableIntentVerified:true,firstVerifiedAt,cancelled:false,hold:false,state:'pending'};
const good={ticket,kvAbsent:true,d1Finished:true,authAbsent:true,sessionsAbsent:true,dependencyProof:true};
const args={project,clock:()=>deadline,load:async()=>[fixture],checkGate:async()=>true,claim:async()=>({ticket}),execute:async()=>true,verify:async()=>good,record:async()=>true};
test('exact seven days; repeat verification cannot move first deadline',async()=>{assert.equal(deadline-firstVerifiedAt,604800000);assert.deepEqual((await inspectPreviewFinalization([{...fixture,lastVerifiedAt:deadline}],{project,now:deadline-1}))[0],{ticket,deadline,state:'ready'});assert.equal((await inspectPreviewFinalization([fixture],{project,now:deadline}))[0].state,'overdue');});
test('wrong project rejected before reading',async()=>{await assert.rejects(runPreviewFinalization({...args,project:'elsewhere',load:()=>assert.fail()}),/preview_scope/);});
test('duplicate tickets close batch',async()=>{await assert.rejects(inspectPreviewFinalization([fixture,fixture],{project,now:deadline}),/batch_integrity/);});
for(const [label,edit] of [['hold',{hold:true}],['cancelled',{cancelled:true}],['unverified',{immutableIntentVerified:false}],['unmarked',{syntheticAutomation:false}],['non-synthetic address',{email:'owner@example.com'}],['future stamp',{firstVerifiedAt:deadline+1}]]){
 test(label+' not selected',async()=>assert.deepEqual(await inspectPreviewFinalization([{...fixture,...edit}],{project,now:deadline}),[]));
}
test('closed gate performs no read or write',async()=>assert.deepEqual(await runPreviewFinalization({...args,checkGate:async()=>false,load:()=>assert.fail()}),{state:'closed',verified:0}));
test('default mode never claims or writes',async()=>{const x=await runPreviewFinalization({...args,claim:()=>assert.fail(),execute:()=>assert.fail()});assert.deepEqual(x,{state:'dry_run',verified:0,ready:1,overdue:1});});
test('claim denied or partial provider result never closes',async()=>{for(const patch of [{claim:async()=>null},{execute:async()=>false},{verify:async()=>({...good,d1Finished:false})},{verify:async()=>({...good,ticket:userId})}])assert.deepEqual(await runPreviewFinalization({...args,...patch,enabled:true,record:()=>assert.fail()}),{state:'incomplete',verified:0,held:1});});
test('matching full provider proof is required before recording',async()=>{let recorded=0;const r=await runPreviewFinalization({...args,enabled:true,record:async()=>{recorded++;return true;}});assert.equal(recorded,1);assert.equal(r.verified,1);});
