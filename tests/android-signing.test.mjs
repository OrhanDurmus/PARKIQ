import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
test('release signing script parses and rejects non-release profile before secrets',()=>{
 const file='scripts/sign-android-release.sh';
 assert.equal(spawnSync('bash',['-n',file]).status,0);
 const r=spawnSync('bash',[file],{env:{...process.env,ROTAPARK_ANDROID_PROFILE:'staging'},encoding:'utf8'});
 assert.notEqual(r.status,0);assert.match(r.stdout,/Release profile required/);
});
test('release signing remains blocked without verified readiness',()=>{
 const r=spawnSync('bash',['scripts/sign-android-release.sh'],{env:{...process.env,ROTAPARK_ANDROID_PROFILE:'release'},encoding:'utf8'});
 assert.notEqual(r.status,0);assert.match(r.stdout,/"ready":false/);
});
test('release workflow uses manual dispatch and preflight dependency, no store publication',()=>{
 const s=readFileSync('.github/workflows/android-release.yml','utf8');
 assert.match(s,/on:\s*workflow_dispatch:/);
 assert.match(s,/needs: preflight/);assert.match(s,/environment: android-release/);
 assert.doesNotMatch(s,/upload-google-play|publishReleaseBundle|serviceAccountJson/);
});
