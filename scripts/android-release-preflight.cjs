// Read-only release gate. Never creates keys, changes DNS, or deploys.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const p=JSON.parse(fs.readFileSync(path.join(root,'config/android-profiles.json'),'utf8'));
function validate(p){
 if(p.schemaVersion!==1||p.applicationId!=='tr.com.rotapark.app')throw Error('Invalid Android profile');
 const expected={staging:['https://rotapark-staging.pages.dev','https://dwlphvkcmvuroljxcdnq.supabase.co','https://staging-rotapark-unified.rotapark-staging.pages.dev'],release:['https://api.rotapark.com.tr','https://ipnvolosinwseweiqiji.supabase.co','https://www.rotapark.com.tr']};
 for(const [name,origins] of Object.entries(expected)){
  const profile=p[name];
  for(const [i,k] of ['apiOrigin','authOrigin','browserOrigin'].entries())if(profile?.[k]!==origins[i])throw Error('Unexpected '+name+' '+k);
 }
 if(p.staging.storeUploadAllowed!==false)throw Error('STAGING cannot be uploaded');
 const required=['apiDnsVerified','nativeCorsVerified','authCallbacksVerified','emailLoginVerified','accountDeletionVerified','previewIsolationVerified','signingVerified','physicalDeviceVerified'];
 const blockers=required.filter(k=>p.release.readiness?.[k]!==true);
 if(!Number.isSafeInteger(p.release.versionCode)||p.release.versionCode<1||p.release.versionCode>2100000000)blockers.push('versionCode');
 if(typeof p.release.versionName!=='string'||!/^\d+\.\d+(\.\d+)?$/.test(p.release.versionName))blockers.push('versionName');
 if(p.release.storeUploadAllowed!==true)blockers.push('storeUploadAllowed');
 return blockers;
}
module.exports={validate};
if(require.main===module){
 const blockers=validate(p);
 console.log(JSON.stringify({profile:'release',ready:blockers.length===0,blockers}));
 if(blockers.length)process.exitCode=1;
}
