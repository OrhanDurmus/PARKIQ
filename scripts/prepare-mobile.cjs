// Stage the current web source for a local Capacitor bundle without deployment.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'www');
const android=process.argv.includes('--android');
const excluded=new Set(['.git','.github','node_modules','www','tests','docs','scripts','android','ios','functions','workers','migrations','supabase','ops','repositories','config']);
const extensions=new Set(['.html','.css','.js','.mjs','.json','.webmanifest','.svg','.png','.jpg','.jpeg','.webp','.gif','.ico','.woff','.woff2','.ttf','.mp3','.wav','.ogg','.txt','.xml','.geojson','.csv']);
let api,profile;
if(android){
  const config=JSON.parse(fs.readFileSync(path.join(root,'capacitor.config.json'),'utf8'));
  if(config.appId!=='tr.com.rotapark.app')throw new Error('Unexpected Android application ID');
  if(config.server?.url)throw new Error('Bundled Android app must not load a remote server URL');
  profile=require('./android-build-profile.cjs').select();
  api=new URL(process.env.ROTAPARK_ANDROID_API_ORIGIN||profile.apiOrigin);
  if(api.origin!==profile.apiOrigin||api.username||api.password||api.search||api.hash||api.pathname!=='/'){
    throw new Error('Android API origin must match the selected profile');
  }
}
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
function copy(src,dst,depth=0){
  if(depth>12)throw new Error('Unexpected asset nesting');
  for(const entry of fs.readdirSync(src,{withFileTypes:true})){
    if(excluded.has(entry.name)||entry.name.startsWith('.'))continue;
    if(['diagnostics.html','ses-testi.html'].includes(entry.name))continue;
    if(depth===0&&['package.json','package-lock.json','capacitor.config.json'].includes(entry.name))continue;
    const from=path.join(src,entry.name),to=path.join(dst,entry.name);
    if(entry.isSymbolicLink())continue;
    if(entry.isDirectory()){fs.mkdirSync(to,{recursive:true});copy(from,to,depth+1)}
    else if(entry.isFile()&&extensions.has(path.extname(entry.name).toLowerCase()))fs.copyFileSync(from,to);
  }
}
copy(root,out);
if(!fs.existsSync(path.join(out,'index.html')))throw new Error('Missing index.html');
// Diagnostic tools remain in the web source, never in a native package.
const entryFile=path.join(out,'index.html');
const entryHtml=fs.readFileSync(entryFile,'utf8').replace(/<a\b[^>]*href=["']\/(?:diagnostics|ses-testi)\.html["'][^>]*>[\s\S]*?<\/a>/gi,'');
fs.writeFileSync(entryFile,entryHtml);
if(android){
  function prepare(dir){
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      const file=path.join(dir,entry.name);
      if(entry.isDirectory()){prepare(file);continue;}
      if(!file.endsWith('.html')&&!file.endsWith('.js'))continue;
      let source=fs.readFileSync(file,'utf8');
      if(!file.endsWith('.html'))continue;
      source=source.replace(/(['"])(\/(?:account|notifications|support-archive|gizlilik)\/)(?=[?'\"])/g,'$1$2index.html');
      // The verified erasure API requires the protected browser origin and session.
      // Keep the in-app entry discoverable; open that web form instead of a broken local API.
      source=source.replace(/(['"])(\/(?:hesap-silme|staff)\/)(?=[?'"])/g,(_match,quote,route)=>quote+profile.browserOrigin+route);
      source=source.replace("if('serviceWorker' in navigator)","if(!window.rotaparkAndroidAuth&&'serviceWorker' in navigator)");
      if(file===path.join(out,'index.html')){
        source=source.replace('class="header-brand"><img src="/apple-touch-icon.jpg"','class="header-brand"><img src="/rotapark-icon-192.png"');
        source=source.replace('</head>','<link rel="stylesheet" href="/themes/android-header.css"></head>');
        source=source.replace(' navigator.geolocation.getCurrentPosition(function(p){',' (window.rotaparkAndroidLocate || navigator.geolocation.getCurrentPosition.bind(navigator.geolocation))(function(p){');
        source=source.replace('startupGpsRequested=true;navigator.geolocation.getCurrentPosition(','startupGpsRequested=true;(window.rotaparkAndroidLocate || navigator.geolocation.getCurrentPosition.bind(navigator.geolocation))(');
        source=source.replace("Konum izni ve GPS yanıtı bekleniyor…';navigator.geolocation.getCurrentPosition(","Konum izni ve GPS yanıtı bekleniyor…';(window.rotaparkAndroidLocate || navigator.geolocation.getCurrentPosition.bind(navigator.geolocation))(");
        source=source.replace('Safari site ayarlarını kontrol edin.','Android Ayarlar üzerinden ROTAPARK konum iznini açın.');
        source=source.replace('iPhone Safari konum iznini açın.','Android Ayarlar üzerinden ROTAPARK konum iznini açın.');
      }
      source=source.replace(/<head[^>]*>/i,head=>head+`<script src="/src/android-mobile.js" data-api-origin="${api.origin}" data-profile="${profile.name}"></script>`);
      fs.writeFileSync(file,source);
    }
  }
  prepare(out);
}
console.log(android?'ROTAPARK Android web assets staged locally for '+profile.name+' APIs.':'ROTAPARK mobile web assets staged locally.');
