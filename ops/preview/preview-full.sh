#!/usr/bin/env bash
set -euo pipefail
umask 077
here=$(cd "$(dirname "$0")" && pwd)
w=$(mktemp -d)
cd "$w"
trap 'pg_ctl -D "$w/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$w"' EXIT
unset PGSERVICE PGOPTIONS PGHOSTADDR
export PGHOST=127.0.0.1 PGPORT=$((35000+RANDOM%16000)) PGUSER=postgres PGDATABASE=postgres
export PGPASSWORD=$(openssl rand -hex 32)
echo "$PGPASSWORD" >pw
initdb -D db -E UTF8 --no-locale -U postgres -A scram-sha-256 --pwfile=pw >/dev/null
start(){ pg_ctl -D db -l "$w/log" -o "-p $PGPORT -c listen_addresses=127.0.0.1 -c unix_socket_directories='' -c jit=off" start >/dev/null; }
start
admin(){ psql -X -Atq -v ON_ERROR_STOP=1 "$@"; }
app_pw=$(openssl rand -hex 24)
app(){ PGPASSWORD="$app_pw" psql -X -Atq -v ON_ERROR_STOP=1 -U authenticated "$@"; }
lost=$(admin -c 'select gen_random_uuid()')
keep=$(admin -c 'select gen_random_uuid()')
admin -c "create role authenticated login password '$app_pw'"
createdb rp_drill
export PGDATABASE=rp_drill
admin -v lost="$lost" -v keep="$keep" -f "$here/preview-projection.sql"
mkdir files
for i in "$lost" "$keep"; do openssl rand 64 >"files/$i";done
sha256sum files/* >objects.sha
cp -a files objects
# CLI builds its schema-only export, including internal schema exclusions.
supabase db dump --remote="postgresql://postgres@127.0.0.1:$PGPORT/rp_drill" --dry-run >cli.sh 2>cli.log
sed '/^export PGPASSWORD=/d' cli.sh | bash >cli.sql
grep -q 'rotapark_account_deletion_requests' cli.sql
pg_dump -Fc -f complete.dump
sha256sum complete.dump >backup.sha
pg_ctl -D db stop >/dev/null
cp -a db cold
start
digest=$(printf %s "$lost"|sha256sum|cut -d' ' -f1)
admin -c "delete from storage.objects where owner_id='$lost'"
test "$(admin -c "select public.rotapark_finish_account_deletion(user_id,request_id) from public.rotapark_account_deletion_requests where user_id='$lost'")" = t
rm "files/$lost"
node "$here/local-bridge.mjs"
test "$(cat outside)" = "$digest"
read -r ticket event_at stamp <proof
sha256sum outside proof >check
pg_ctl -D db stop >/dev/null
mv db after
mv cold db
# Offline service gate outside of the backup. No application login before reconciliation.
echo 'host all postgres 127.0.0.1/32 scram-sha-256' >db/pg_hba.conf
echo 'host all all 127.0.0.1/32 reject' >>db/pg_hba.conf
start
closed(){ if app -c 'select 1' >access 2>&1; then exit 8;fi;grep -Eq 'reject|not permitted|denied' access; }
closed
test "$(admin -c 'select count(*) from auth.users')" = 2
echo 'physical restore: old accounts present, application blocked'
admin -c 'alter role authenticated nologin'
dropdb --maintenance-db=postgres rp_drill
createdb --maintenance-db=postgres rp_drill
sha256sum -c backup.sha
pg_restore --single-transaction --exit-on-error -d rp_drill complete.dump
cp -a objects/. files/
sha256sum -c objects.sha >/dev/null
test "$(admin -c 'select count(*) from auth.users')" = 2
closed
echo 'logical restore: complete PostgreSQL archive and external objects restored'
check_manifest(){ sha256sum -c check >/dev/null 2>&1 && test -s outside; }
mv outside tmp; if check_manifest;then exit 2;fi;closed
echo corrupt >outside; if check_manifest;then exit 3;fi;closed
mv tmp outside; check_manifest
gate(){ admin -1 -v ticket="$ticket" -v event_at="$event_at" -v digest="$(cat outside)" -v checked="$1" -v status="$2" -f "$here/preview-reconcile.sql"; }
if gate 123 verified 2>err;then exit 4;fi; grep -q 'unverified evidence' err;closed
if gate "$(date +%s)" closed 2>err;then exit 5;fi;grep -q 'unverified evidence' err;closed
admin -c 'alter table storage.objects disable row level security'
if gate "$stamp" verified 2>err; then exit 6;fi;grep -q 'restore integrity mismatch' err;closed
test "$(admin -c 'select count(*) from auth.users')" = 2
admin -c 'alter table storage.objects enable row level security'
echo 'missing, corrupt, stale, pending, RLS disabled: denied and rolled back'
gate "$(date +%s)" verified
closed
test "$(admin -c "select public.rp_preview_erasure_state('$ticket','$digest')")" = verified
if admin -c "insert into auth.users(id,raw_app_meta_data) values('$lost','{\"rp_fixture\":\"delete-preview-v1\"}')" 2>err; then exit 7;fi
grep -q 'restore blocked' err
rm "files/$lost"
cmp "files/$keep" "objects/$keep"
test "$(find files -type f|wc -l)" = 1
for t in auth.users auth.identities auth.sessions auth.refresh_tokens auth.mfa_factors auth.mfa_challenges auth.mfa_amr_claims auth.mfa_recovery_code_sets auth.mfa_recovery_codes auth.one_time_tokens public.rotapark_account_deletion_requests storage.objects;do
 test "$(admin -c "select count(*) from $t")" = 1
done
test "$(admin -c "select id from auth.users")" = "$keep"
admin -c "alter role authenticated login"
echo 'host all all 127.0.0.1/32 scram-sha-256' >db/pg_hba.conf
pg_ctl -D db reload >/dev/null
sleep 0.3
for u in "$lost" "$keep";do
 n=$(app -c "set request.jwt.claim.sub='$u';select count(*) from storage.objects")
 if [[ $u = "$lost" ]];then test "$n" = 0;else test "$n" = 1;fi
done
echo 'reconciled: only control account and object survive; owner RLS and trigger passed'
