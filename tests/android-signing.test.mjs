import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,copyFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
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

test('synthetic archive: actual JDK signing verifies correct certificate and rejects wrong fingerprint',()=>{
 const root=mkdtempSync(join(tmpdir(),'rotapark-signing-fixture-'));
 try{
  const put=(name,body)=>{const f=join(root,name);mkdirSync(join(f,'..'),{recursive:true});writeFileSync(f,body);};
  mkdirSync(join(root,'scripts'));
  for(const name of ['sign-android-release.sh','android-release-preflight.cjs'])copyFileSync('scripts/'+name,join(root,'scripts',name));
  // Readiness is changed ONLY in this disposable fixture. No real project secrets or bundle.
  const p=JSON.parse(readFileSync('config/android-profiles.json','utf8'));
  p.release.storeUploadAllowed=true;p.release.versionCode=1;p.release.versionName='1.0';
  for(const k of Object.keys(p.release.readiness))p.release.readiness[k]=true;
  put('config/android-profiles.json',JSON.stringify(p));
  const password='fixture-password-not-secret';
  const run=(cmd,args,env={})=>spawnSync(cmd,args,{cwd:root,env:{...process.env,...env},encoding:'utf8'});
  const ok=(cmd,args)=>{const r=run(cmd,args);assert.equal(r.status,0,r.stderr+' '+r.stdout);return r;};
  ok('git',['init','-q']);ok('git',['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-qm','synthetic signing fixture']);
  ok('keytool',['-genkeypair','-alias','fixture','-keyalg','RSA','-keysize','2048','-validity','365','-dname','CN=Disposable Test Only','-storetype','PKCS12','-keystore','fixture.p12','-storepass',password,'-keypass',password]);
  ok('keytool',['-exportcert','-alias','fixture','-keystore','fixture.p12','-storepass',password,'-file','fixture.der']);
  const fingerprint=createHash('sha256').update(readFileSync(join(root,'fixture.der'))).digest('hex');
  put('synthetic.txt','Not an Android application');
  const bundle='android/app/build/outputs/bundle/release/app-release.aab';
  mkdirSync(join(root,bundle,'..'),{recursive:true});
  ok('zip',['-q',bundle,'synthetic.txt']);
  const env={ROTAPARK_ANDROID_PROFILE:'release',RP_UPLOAD_KEYSTORE_B64:readFileSync(join(root,'fixture.p12')).toString('base64'),RP_UPLOAD_STORE_PASSWORD:password,RP_UPLOAD_KEY_PASSWORD:password,RP_UPLOAD_KEY_ALIAS:'fixture',RP_UPLOAD_CERT_SHA256:'0'.repeat(64)};
  const reject=run('bash',['scripts/sign-android-release.sh'],env);
  assert.notEqual(reject.status,0);assert.match(reject.stdout,/does not match approved fingerprint/);assert.equal(existsSync(join(root,'release-output')),false);
  const signed=run('bash',['scripts/sign-android-release.sh'],{...env,RP_UPLOAD_CERT_SHA256:fingerprint});
  assert.equal(signed.status,0,signed.stderr+' '+signed.stdout);
  const output=join(root,'release-output/rotapark-release.aab');
  assert.ok(existsSync(output));
  const checksum=createHash('sha256').update(readFileSync(output)).digest('hex');
  assert.match(readFileSync(output+'.sha256','utf8'),new RegExp('^'+checksum));
  assert.match(readFileSync(join(root,'release-output/source-commit.txt'),'utf8'),/^[a-f0-9]{40}\s*$/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
