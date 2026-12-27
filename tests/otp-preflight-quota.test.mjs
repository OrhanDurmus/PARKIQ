import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const source=readFileSync(new URL('../functions/api/otp-preflight.js',import.meta.url),'utf8');
const sql=source.match(/prepare\('(INSERT INTO otp_preflight_quota[^']+)'\)/)[1];
test('OTP quota enforces both rolling limits atomically',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../migrations/otp-preflight-quota.sql',import.meta.url),'utf8'));
 const stmt=db.prepare(sql), now=4000000;
 const insert=(ip,email,t=now)=>Number(stmt.run(ip,email,t,ip,t-3600000,email,t-3600000).changes);
 for(let i=0;i<5;i++)assert.equal(insert('ip'+i,'email'),1);
 assert.equal(insert('other','email'),0);
 for(let i=0;i<20;i++)assert.equal(insert('shared','email'+i),1);
 assert.equal(insert('shared','new'),0);
 assert.equal(insert('shared','email',now+3600001),1);
 db.close();
});
