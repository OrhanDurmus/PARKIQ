// Create a local Capacitor web bundle without changing the deployed website.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'www');
const excluded=new Set(['.git','.github','node_modules','www','tests','docs','scripts','android','ios','functions','workers','migrations','supabase']);
const rootOnlyFiles=new Set(['package.json','package-lock.json','capacitor.config.json','wrangler.toml']);
const extensions=new Set(['.html','.css','.js','.json','.webmanifest','.svg','.png','.jpg','.jpeg','.webp','.gif','.ico','.woff','.woff2','.ttf','.mp3','.wav','.ogg','.txt','.xml','.geojson','.csv']);
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
function copy(src,dst,depth=0){
  if(depth>12)throw new Error('Unexpected asset nesting');
  for(const entry of fs.readdirSync(src,{withFileTypes:true})){
    if(excluded.has(entry.name)||entry.name.startsWith('.')||(depth===0&&rootOnlyFiles.has(entry.name)))continue;
    const from=path.join(src,entry.name),to=path.join(dst,entry.name);
    if(entry.isSymbolicLink())continue;
    if(entry.isDirectory()){fs.mkdirSync(to,{recursive:true});copy(from,to,depth+1)}
    else if(entry.isFile()&&extensions.has(path.extname(entry.name).toLowerCase()))fs.copyFileSync(from,to);
  }
}
copy(root,out);
if(!fs.existsSync(path.join(out,'index.html')))throw new Error('Missing index.html');
for(const name of [...excluded,'package.json','package-lock.json','capacitor.config.json','wrangler.toml']){
  if(fs.existsSync(path.join(out,name)))throw new Error('Forbidden mobile bundle entry: '+name);
}
console.log('ROTAPARK mobile web assets staged in www/');
