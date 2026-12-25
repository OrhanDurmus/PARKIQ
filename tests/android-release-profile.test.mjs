import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const {validate}=require('../scripts/android-release-preflight.cjs');
const profile=()=>JSON.parse(readFileSync(new URL('../config/android-profiles.json',import.meta.url),'utf8'));
test('release profile blocks unverified infrastructure, signing, version and device readiness',()=>{
 const p=profile();assert.equal(validate(p).length,11);
 const run=spawnSync(process.execPath,['scripts/android-release-preflight.cjs'],{encoding:'utf8'});
 assert.equal(run.status,1);assert.equal(JSON.parse(run.stdout).ready,false);
});
test('release profile rejects cross-environment API, auth or browser origins',()=>{
 for(const field of ['apiOrigin','authOrigin','browserOrigin']){
  const p=profile();p.release[field]=p.staging[field];assert.throws(()=>validate(p),/Unexpected release/);
 }
 const p=profile();p.staging.storeUploadAllowed=true;assert.throws(()=>validate(p),/STAGING cannot/);
});
test('missing readiness never passes even if upload is marked allowed',()=>{
 const p=profile();p.release.storeUploadAllowed=true;p.release.versionCode=1;p.release.versionName='1.0';
 delete p.release.readiness;assert.equal(validate(p).length,8);
});

test('native auth template renders only selected auth and staff hosts',()=>{
 const {renderAuth,select}=require('../scripts/android-build-profile.cjs');
 const p=profile(),source=readFileSync(new URL('../scripts/android-native/RotaparkAuth.java',import.meta.url),'utf8');
 assert.equal(renderAuth(source,p.staging),source);
 const release=renderAuth(source,p.release);
 assert.ok(release.includes(new URL(p.release.authOrigin).hostname));
 assert.ok(release.includes(p.release.browserOrigin+'/staff/'));
 assert.ok(!release.includes(new URL(p.staging.authOrigin).hostname));
 assert.throws(()=>select('release'),/Android release blocked/);
 assert.throws(()=>select('unknown'),/Unknown Android profile/);
});
