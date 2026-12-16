// Local offline transport. Never calls a network endpoint.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import worker from './erasure-cron.mjs';
assert.equal(process.env.PGHOST,'127.0.0.1');
assert.equal(process.env.PGDATABASE,'rp_drill');
const db=new DatabaseSync('independent.sqlite');
db.exec(readFileSync(new URL('./erasure-log.sql',import.meta.url),'utf8'));
const DB={prepare(sql){let a=[];const st=db.prepare(sql);return {bind(...args){a=args;return this},run:()=>st.run(...a),first:()=>st.get(...a),all:()=>({results:st.all(...a)})}},batch(list){db.exec('begin');try{list.forEach(x=>x.run());db.exec('commit')}catch(e){db.exec('rollback');throw e}}};
function query(input){return execFileSync('psql',['-XAtq','-v','ON_ERROR_STOP=1'],{input,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim()}
const tick=()=>worker.scheduled({scheduledTime:Date.now()},{DB});
await tick();
const {verifier}=db.prepare('select verifier from rp_sync_v1').get();
const sql=readFileSync(new URL('./sync-snapshot.sql',import.meta.url),'utf8');
query(sql.replace('VERIFIER',verifier));
assert.throws(()=>query('set role anon;select public.rp_preview_sync_snapshot();'));
globalThis.fetch=async(url,opts)=>{
 const token=opts.headers['x-rp-proof'];assert.match(token,/^[a-f0-9-]{72}$/);
 return new Response(query("set role anon;set request.headers='"+JSON.stringify({'x-rp-proof':token})+"';select public.rp_preview_sync_snapshot();"));
};
await tick();
const row=db.prepare("select receipt,digest,finished,ok from rp_preview_erasure_log cross join rp_sync_v1 where state='verified' and finished is not null and ok>=unixepoch()-240").get();
assert.ok(row?.digest);assert.equal(db.prepare('select count(*) n from rp_preview_erasure_log').get().n,1);
writeFileSync('outside',row.digest);
writeFileSync('proof',row.receipt+' '+row.finished+' '+row.ok+'\n');
console.log('offline transport: real SQL snapshot, wrong credentials rejected, independent SQLite mirror verified');
