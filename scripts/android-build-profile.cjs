// Shared build-time selection. Release remains blocked until recorded preflight passes.
const fs=require('node:fs');
const path=require('node:path');
const {validate}=require('./android-release-preflight.cjs');
function select(name=process.env.ROTAPARK_ANDROID_PROFILE||'staging'){
 if(!['staging','release'].includes(name))throw Error('Unknown Android profile');
 const p=JSON.parse(fs.readFileSync(path.join(__dirname,'../config/android-profiles.json'),'utf8'));
 const blockers=validate(p);
 if(name==='release'&&blockers.length)throw Error('Android release blocked: '+blockers.join(', '));
 return {...p[name],name};
}
function renderAuth(source,p){
 const host='dwlphvkcmvuroljxcdnq.supabase.co',browser='https://staging-rotapark-unified.rotapark-staging.pages.dev';
 if(!source.includes(host)||!source.includes(browser))throw Error('Native auth template mismatch');
 return source.replace(host,new URL(p.authOrigin).hostname).replace(browser,p.browserOrigin);
}
module.exports={select,renderAuth};
