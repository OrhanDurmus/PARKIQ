#!/bin/bash
# Cold snapshot of a disposable PostgreSQL cluster. No network listeners.
set -euo pipefail
umask 077
w=$(mktemp -d)
trap 'rm -rf "$w"' EXIT
initdb -D "$w/db" -U drill --no-locale -E UTF8 >/dev/null
sql(){
 postgres --single -D "$w/db" -c jit=off postgres > "$w/result" 2>&1
 if grep -E 'ERROR|FATAL|PANIC' "$w/result";then exit 1;fi
}
sql <<'SQL'
create schema auth;
create table auth.users(id uuid primary key, email text);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users on delete cascade);
create table auth.refresh_tokens(id uuid primary key,session_id uuid references auth.sessions on delete cascade);
create table auth.identities(id uuid primary key,user_id uuid references auth.users on delete cascade);
create table reports(id uuid primary key,user_id uuid references auth.users on delete cascade);
create table restore_guard(digest bytea primary key);
insert into auth.users values(gen_random_uuid(),'removed@example.invalid'),(gen_random_uuid(),'control@example.invalid');
insert into auth.sessions select gen_random_uuid(),id from auth.users;
insert into auth.refresh_tokens select gen_random_uuid(),id from auth.sessions;
insert into auth.identities select gen_random_uuid(),id from auth.users;
insert into reports select gen_random_uuid(),id from auth.users;
SQL
cp -a "$w/db" "$w/full"
sql <<SQL
begin;
insert into restore_guard select sha256(convert_to(id::text,'UTF8')) from auth.users where email='removed@example.invalid';
delete from auth.users where email='removed@example.invalid';
commit;
copy (select encode(digest,'hex') from restore_guard) to '$w/ledger';
SQL
sha256sum "$w/ledger" > "$w/checkpoint"
mv "$w/db" "$w/offline"
cp -a "$w/full" "$w/db"
sql <<'SQL'
select 1 / ((select count(*) from auth.users)=2 and not exists(select from restore_guard))::int;
SQL
verify(){ test -s "$w/ledger" && sha256sum -c "$w/checkpoint" >/dev/null 2>&1; }
mv "$w/ledger" "$w/safe"
if verify;then exit 1;fi
echo corrupt > "$w/ledger"
if verify;then exit 1;fi
mv "$w/safe" "$w/ledger"
verify
sql <<SQL
begin;
create temp table manifest(h text check(h ~ '^[a-f0-9]{64}$'));
copy manifest from '$w/ledger';
insert into restore_guard select decode(h,'hex') from manifest on conflict do nothing;
delete from auth.sessions;
delete from auth.users u using restore_guard g where sha256(convert_to(u.id::text,'UTF8'))=g.digest;
select 1 / (not exists(select from auth.users where email='removed@example.invalid') and exists(select from auth.users where email='control@example.invalid') and not exists(select from auth.sessions) and not exists(select from auth.refresh_tokens) and (select count(*) from auth.identities)=1 and (select count(*) from reports)=1)::int;
commit;
SQL
echo 'PASS full physical restore, missing and corrupt ledger rejected, deleted account absent, control preserved, sessions and refresh tokens empty'
