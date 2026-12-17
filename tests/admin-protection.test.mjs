import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { verifiedAdmin } from '../functions/_lib/admin-access.mjs';
import * as support from '../functions/admin/api/contact-support.js';
import * as appeals from '../functions/admin/api/blocked-support.js';
import * as flash from '../functions/admin/api/flash-message.js';
import { env as previewEnv, previewRequest, mockPreviewShield } from './helpers/preview-shield.mjs';
import * as reports from '../functions/admin/api/reports.js';
import * as users from '../functions/admin/api/users.js';
import * as parking from '../functions/admin/api/parking-accuracy-reports.js';
import * as business from '../functions/admin/api/applications.js';
import * as issueAccess from '../functions/admin/api/issue-access.js';

const origin = 'https://preview.example.invalid';
const email = 'founder@example.invalid';
const team = 'https://plain-feather-2800.cloudflareaccess.com';
const id = '99999999-9999-4999-8999-999999999999';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const kid = 'unit-test-key';
const env = {
  ACCESS_ADMIN_EMAILS: email, ACCESS_ADMIN_AUD: 'preview-audience',
  SUPABASE_URL: 'https://preview.supabase.co', SUPABASE_ANON_KEY: 'sb_publishable_test'
};

function assertion(claims = {}) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const data = encode({ alg: 'RS256', kid }) + '.' + encode({
    iss: team, aud: ['preview-audience'], email, exp: Date.now() / 1000 + 60, ...claims
  });
  return data + '.' + sign('RSA-SHA256', Buffer.from(data), privateKey).toString('base64url');
}

function request(path, method = 'GET', body, headers = {}) {
  return new Request(origin + path, {
    method,
    headers: {
      Origin: origin,
      Authorization: 'Bearer synthetic-supabase-session',
      'Cf-Access-Jwt-Assertion': assertion(),
      ...(body === undefined ? {} : {'Content-Type': 'application/json'}),
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

function mockUpstream({ founder = true, sessionEmail = email } = {}) {
  return async url => {
    const address = String(url);
    if (address === team + '/cdn-cgi/access/certs') return Response.json({
      keys: [{ ...publicKey.export({ format:'jwk' }), kid }]
    });
    if (address === env.SUPABASE_URL + '/auth/v1/user') return Response.json({ id, email: sessionEmail });
    if (address === env.SUPABASE_URL + '/rest/v1/rpc/rotapark_admin_is_founder') return Response.json(founder);
    throw Error('Unexpected upstream request: ' + address);
  };
}

function d1(t) {
  const database = new DatabaseSync(':memory:');
  t.after(() => database.close());
  const file = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
  database.exec(file('schema.sql'));
  for (const name of [
    '0002_business_locations.sql','0003_occupancy.sql','0004_business_hours.sql',
    '0005_business_pricing.sql','0006_occupancy_history.sql','staging-staff-support.sql',
    'staging-parking-report-review-audit.sql'
  ]) database.exec(file('migrations/' + name));
  database.exec(`CREATE TABLE parking_accuracy_reports(
    id INTEGER PRIMARY KEY, osm_type TEXT, osm_id TEXT,lat REAL,lng REAL,name TEXT,
    reason TEXT,note TEXT,status TEXT,created_at TEXT,archived_at TEXT
  )`);
  const adapt = (sql, parameters = []) => ({
    bind: (...values) => adapt(sql, values),
    all: () => ({results: database.prepare(sql).all(...parameters)}),
    first: () => database.prepare(sql).get(...parameters),
    run: () => ({meta: database.prepare(sql).run(...parameters)})
  });
  return { database, DB: {
    prepare: adapt,
    batch(statements) {
      database.exec('BEGIN');
      try {
        const results = statements.map(statement=>statement.run());
        database.exec('COMMIT');
        return results;
      } catch (error) { database.exec('ROLLBACK'); throw error; }
    }
  }};
}

test('protected routes require both identities, Preview audience and a same-origin write', async () => {
  const path = '/admin/api/reports';
  assert.deepEqual(await verifiedAdmin(request(path),env,mockUpstream()),{userId:id});
  assert.equal(await verifiedAdmin(request(path),env,mockUpstream({founder:false})),null);
  assert.equal(await verifiedAdmin(request(path),env,mockUpstream({sessionEmail:'different@example.invalid'})),null);
  assert.equal(await verifiedAdmin(request(path,'POST',{}, {Origin:'https://unrelated.example.invalid'}),env,mockUpstream()),null);
  assert.equal(await verifiedAdmin(request(path,'GET',undefined,{'Cf-Access-Jwt-Assertion':assertion({aud:['other']})}),env,mockUpstream()),null);
  assert.equal(await verifiedAdmin(request(path,'GET',undefined,{'Cf-Access-Jwt-Assertion':assertion({exp:1})}),env,mockUpstream()),null);
});

test('the branch Preview accepts only its Access audience, independent of the canonical site settings', async () => {
  const branch = 'https://staging-rotapark-unified.rotapark-staging.pages.dev';
  const audience = '5a9dd27933fd2a539707df57e5df8111acdece13ebfd02af05ea48286b7cd874';
  const canonicalAudience = 'c7b0e34e2482478b3dfae84dc2e4e695069b10b6ac67bbff1209e88fc224e2ce';
  const configured = { ...env, ACCESS_ADMIN_AUD: canonicalAudience };
  const identity = (target, audiences, settings) => verifiedAdmin(new Request(target + '/admin/api/reports', {
    headers: {
      Authorization: 'Bearer synthetic-supabase-session',
      'Cf-Access-Jwt-Assertion': assertion({ aud: audiences })
    }
  }), settings, mockUpstream());

  assert.deepEqual(await identity(branch, [audience], configured), {userId:id});
  assert.deepEqual(await identity(branch, [audience], {...env, ACCESS_ADMIN_AUD:undefined}), {userId:id});
  assert.equal(await identity(branch, [canonicalAudience], configured), null);
  assert.equal(await identity(branch, undefined, configured), null);
  assert.deepEqual(await identity(origin, [canonicalAudience], configured), {userId:id});
  assert.equal(await identity(origin, [audience], configured), null);
});

test('anonymous methods cannot touch any management backing store', async () => {
  for (const handlers of [support,appeals,flash,reports,users,parking,business,issueAccess]) {
    for (const [name,handler] of Object.entries(handlers)) {
      if (!name.startsWith('onRequest')) continue;
      const req = new Request(origin + '/admin/api/test', {method:name.slice(9).toUpperCase()});
      const response = await handler({request:req,env:{
        ...env, get DB(){ throw Error('anonymous D1 access'); },
        get ISPARK_SNAPSHOTS(){ throw Error('anonymous KV access'); }
      }});
      assert.ok([401,403].includes(response.status),name+' returned '+response.status);
    }
  }
});

test('support replies and reopening preserve a synthetic request and its previous reply', async t => {
  t.mock.method(globalThis,'fetch',mockUpstream());
  const { database, DB } = d1(t);
  database.prepare('INSERT INTO contact_support_requests VALUES(?,?,?,?,?,?)')
    .run(id,'member@example.invalid','Konu','Sentetik mesaj','open',1);
  const execute = body => support.onRequestPost({request:request('/admin/api/contact-support','POST',body),env:{...env,DB}});
  assert.equal((await execute(null)).status,400);
  assert.equal((await execute({action:'reply',id,message:'Sentetik yanıt'})).status,200);
  assert.equal((await execute({action:'reply',id,message:'Çift istek'})).status,409);
  assert.equal((await execute({id,status:'open'})).status,200);
  const row = database.prepare('SELECT t.status,r.message FROM contact_support_requests t JOIN support_admin_replies r ON t.id=r.request_id').get();
  assert.equal(row.status,'open');
  assert.equal(row.message,'Sentetik yanıt');
});

test('founder parking action audits the review and archive retains the map decision', async t => {
  t.mock.method(globalThis,'fetch',mockUpstream());
  const { database, DB } = d1(t);
  const api = '/admin/api/parking-accuracy-reports';
  const execute = (method,body,handler) => handler({request:request(api,method,body),env:{...env,DB}});
  database.exec("INSERT INTO parking_accuracy_reports(id,status,reason) VALUES(1,'pending','not_parking')");
  assert.equal((await execute('PATCH',{id:1,status:'approved'},parking.onRequestPatch)).status,200);
  assert.equal((await execute('PATCH',{id:1,status:'rejected'},parking.onRequestPatch)).status,404);
  assert.equal(database.prepare('SELECT actor_user_id FROM parking_report_review_audit').get().actor_user_id,id);
  assert.equal((await execute('DELETE',{id:1},parking.onRequestDelete)).status,200);
  assert.equal(database.prepare('SELECT status FROM parking_accuracy_reports').get().status,'approved');
  assert.equal((await execute('PUT',{id:1},parking.onRequestPut)).status,200);
  assert.equal(database.prepare('SELECT archived_at FROM parking_accuracy_reports').get().archived_at,null);
});

test('a D1 audit failure rolls back the parking review and permits a clean retry', async t => {
  t.mock.method(globalThis,'fetch',mockUpstream());
  const { database, DB } = d1(t);
  database.exec(`
    INSERT INTO parking_accuracy_reports(id,status,reason) VALUES(1,'pending','not_parking');
    CREATE TRIGGER audit_unavailable BEFORE INSERT ON parking_report_review_audit
    BEGIN SELECT RAISE(ABORT,'Synthetic audit outage'); END;
  `);
  const review = () => parking.onRequestPatch({
    request: request('/admin/api/parking-accuracy-reports','PATCH',{id:1,status:'approved'}),
    env: { ...env, DB }
  });
  assert.equal((await review()).status,503);
  assert.equal(database.prepare('SELECT status FROM parking_accuracy_reports WHERE id=1').get().status,'pending');
  assert.equal(database.prepare('SELECT count(*) AS count FROM parking_report_review_audit').get().count,0);

  database.exec('DROP TRIGGER audit_unavailable');
  assert.equal((await review()).status,200);
  assert.equal(database.prepare('SELECT count(*) AS count FROM parking_report_review_audit').get().count,1);
});

test('business review, access creation and confirmed deletion use scoped synthetic records', async t => {
  t.mock.method(globalThis,'fetch',mockUpstream());
  const { database, DB } = d1(t);
  database.exec("INSERT INTO business_applications(id,name,district) VALUES(1,'Test','District'); INSERT INTO business_locations(application_id,lat,lng) VALUES(1,41,29)");
  const api = '/admin/api/applications';
  const run = (handler,method,body,path=api) => handler({request:request(path,method,body),env:{...env,DB}});
  assert.equal((await run(business.onRequestPatch,'PATCH',{id:1,status:'approved'})).status,200);
  const token = await (await run(issueAccess.onRequestPost,'POST',{id:1},'/admin/api/issue-access')).json();
  assert.match(token.token,/^[0-9a-f]{64}$/);
  assert.notEqual(database.prepare('SELECT token_hash FROM business_occupancy').get().token_hash,token.token);
  assert.equal((await run(business.onRequestDelete,'DELETE',{id:1})).status,400);
  assert.equal((await run(business.onRequestDelete,'DELETE',{id:1,confirm:'DELETE'})).status,200);
  assert.equal(database.prepare('SELECT count(*) AS count FROM business_applications').get().count,0);
});

test('moderation minimises returned ownership data and records the verified actor', async t => {
  t.mock.method(globalThis,'fetch',mockUpstream());
  const street = 'community:street:' + id;
  const entries = new Map([[street, {id, lat:41,lng:29, expiresAt:Date.now()+60000, ownerTokenHash:'fixture-secret',ownerId:'fixture-owner'}]]);
  const kv = {
    list: async ({prefix}) => ({keys:[...entries.keys()].filter(key=>key.startsWith(prefix)).map(name=>({name})),list_complete:true}),
    get: async key=>entries.get(key),
    put: async (key,value)=>entries.set(key,JSON.parse(value)),
    delete: async key=>entries.delete(key)
  };
  const run = (handler,method,body) => handler({request:request('/admin/api/reports',method,body),env:{...env,ISPARK_SNAPSHOTS:kv}});
  const listed = await (await run(reports.onRequestGet,'GET')).json();
  assert.equal(listed.points[0].id,id);
  assert.equal('ownerTokenHash' in listed.points[0],false);
  assert.equal('ownerId' in listed.points[0],false);
  assert.equal((await run(reports.onRequestDelete,'DELETE',{id,reason:'duplicate'})).status,200);
  assert.equal(entries.has(street),false);
  assert.equal([...entries.values()][0].actorUserId,id);
  const selfBlock = await users.onRequestPost({request:request('/admin/api/users','POST',{id,action:'block'}),env:{...env,ISPARK_SNAPSHOTS:kv}});
  assert.equal(selfBlock.status,400);
});

test('founder flash lifecycle reports missing statistics and storage failure explicitly', async t => {
  const phases=mockPreviewShield(t);
  const entries = new Map();
  const kv = {
    get: async key=>entries.get(key)??null,
    list: async ({prefix})=>({list_complete:true,keys:[...entries.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name}))}),
    put: async (key,value)=>entries.set(key,JSON.parse(value)),
    delete: async key=>entries.delete(key)
  };
  const run = (handler,method,body,path='/admin/api/flash-message') =>
    handler({request:previewRequest(path,method,body,{headers:method==='GET'?{}:{'Idempotency-Key':crypto.randomUUID()}}),env:{...previewEnv,ISPARK_SNAPSHOTS:kv}});
  assert.equal((await run(flash.onRequestPost,'POST',{message:{},durationHours:1})).status,400);
  assert.equal(phases.length,0);
  assert.equal((await run(flash.onRequestPost,'POST',{message:'Sentetik duyuru',durationHours:1})).status,200);
  const history = await (await run(flash.onRequestGet,'GET',undefined,'/admin/api/flash-message?view=history')).json();
  assert.equal(history.statsUnavailable,true);
  assert.equal(history.history[0].stats,null);
  assert.equal((await run(flash.onRequestDelete,'DELETE')).status,200);
  assert.equal((await (await run(flash.onRequestGet,'GET')).json()).message,null);
  assert.deepEqual(phases,['claim','plan','finish','claim','plan','finish']);
  kv.get = async () => { throw Error('synthetic outage'); };
  assert.equal((await run(flash.onRequestGet,'GET')).status,503);
});
