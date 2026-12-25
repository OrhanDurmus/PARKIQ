import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('Android package isolates STAGING, resolves legal routes and keeps runtime modules only', () => {
  const root=mkdtempSync(join(tmpdir(),'rotapark-mobile-test-'));
  try {
    const put=(name,body)=>{ const file=join(root,name); mkdirSync(join(file,'..'),{recursive:true}); writeFileSync(file,body); };
    mkdirSync(join(root,'scripts'));
    copyFileSync(new URL('../scripts/prepare-mobile.cjs',import.meta.url),join(root,'scripts/prepare-mobile.cjs'));
    for(const file of ['android-build-profile.cjs','android-release-preflight.cjs'])copyFileSync(new URL('../scripts/'+file,import.meta.url),join(root,'scripts',file));
    put('config/android-profiles.json',readFileSync(new URL('../config/android-profiles.json',import.meta.url),'utf8'));
    put('capacitor.config.json',JSON.stringify({appId:'tr.com.rotapark.app'}));
    put('index.html','<head></head><a href="/gizlilik/">Gizlilik</a><a href="/diagnostics.html">Debug</a><a href="/ses-testi.html">Voice test</a><a href="/staff/">Staff</a><a href="/hesap-silme/?from=app">Hesap silme</a>');
    put('diagnostics.html','debug'); put('ses-testi.html','voice test');
    put('gizlilik/index.html','<head></head>'); put('hesap-silme/index.html','<head></head>');
    put('src/preview-rpc.mjs','export const enabled=true;');
    put('ops/preview/internal.json','{}'); put('repositories/internal.js',''); put('package-lock.json','{}');
    const run=(origin)=>spawnSync(process.execPath,['scripts/prepare-mobile.cjs','--android'],{cwd:root,env:{...process.env,ROTAPARK_ANDROID_PROFILE:'staging',ROTAPARK_ANDROID_API_ORIGIN:origin},encoding:'utf8'});
    for(const origin of ['https://rotapark.com.tr','https://example.invalid','http://rotapark-staging.pages.dev','https://rotapark-staging.pages.dev/other','https://user@rotapark-staging.pages.dev']) {
      assert.notEqual(run(origin).status,0,origin);
      assert.equal(existsSync(join(root,'www')),false);
    }
    const blocked=spawnSync(process.execPath,['scripts/prepare-mobile.cjs','--android'],{cwd:root,env:{...process.env,ROTAPARK_ANDROID_PROFILE:'release'},encoding:'utf8'});
    assert.notEqual(blocked.status,0);assert.match(blocked.stderr,/Android release blocked/);assert.equal(existsSync(join(root,'www')),false);
    const result=run('https://rotapark-staging.pages.dev'); assert.equal(result.status,0,result.stderr);
    const html=readFileSync(join(root,'www/index.html'),'utf8');
    assert.doesNotMatch(html,/diagnostics\.html|ses-testi\.html/);
    for(const file of ['diagnostics.html','ses-testi.html']) assert.equal(existsSync(join(root,'www',file)),false,file);
    assert.match(html,/data-api-origin="https:\/\/rotapark-staging\.pages\.dev"/);
    assert.ok(html.includes('href="/gizlilik/index.html"'));
    assert.ok(html.includes('href="https://staging-rotapark-unified.rotapark-staging.pages.dev/hesap-silme/?from=app"'));
    assert.ok(html.includes('href="https://staging-rotapark-unified.rotapark-staging.pages.dev/staff/"'));
    for(const file of ['gizlilik/index.html','hesap-silme/index.html','src/preview-rpc.mjs']) assert.ok(existsSync(join(root,'www',file)),file);
    for(const file of ['ops','repositories','config','package-lock.json','capacitor.config.json']) assert.equal(existsSync(join(root,'www',file)),false,file);
  } finally {rmSync(root,{recursive:true,force:true});}
});
