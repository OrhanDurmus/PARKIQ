-- Local isolated test cluster only, run with -1 and ON_ERROR_STOP.
-- Keep the cluster closed to the application until every assertion succeeds.
create temporary table manifest(digest bytea primary key, until_at timestamptz not null, state text not null, checked_at timestamptz not null);
insert into manifest values(decode(:'digest','hex'),to_timestamp(:'event_at'::bigint)+interval '30 days',:'status',to_timestamp(:'checked'::bigint));
do $$
begin
 if current_database()<>'rp_drill' or (select count(*) from manifest)<>1 or exists(
 select from manifest where state<>'verified' or octet_length(digest)<>32 or checked_at not between now()-interval '4 minutes' and now()+interval '5 seconds'
 ) then raise exception 'unverified evidence';end if;
 if (select count(*) from auth.users u join manifest m on m.digest=sha256(convert_to(u.id::text,'UTF8')) where u.raw_app_meta_data->>'rp_fixture'='delete-preview-v1')<>1 then raise exception 'unexpected scope';end if;
end $$;
insert into rp_retention_preview.records(receipt,kind,event_at,hold) values(:'ticket','proof',to_timestamp(:'event_at'::bigint),false);
insert into rp_retention_preview.restore_guard select digest,until_at from manifest;
delete from storage.objects where sha256(convert_to(owner_id,'UTF8')) in (select digest from manifest);
delete from auth.users where sha256(convert_to(id::text,'UTF8')) in (select digest from manifest) and raw_app_meta_data->>'rp_fixture'='delete-preview-v1';
do $$
declare k uuid; f uuid;
begin
 select id into strict k from auth.users;
 if (select count(*) from auth.sessions where user_id=k)<>1 or
 (select count(*) from auth.refresh_tokens where user_id=k::text)<>1 or
 (select count(*) from auth.identities where user_id=k)<>1 or
 (select count(*) from auth.mfa_factors where user_id=k)<>1 or
 (select count(*) from auth.mfa_challenges)<>1 or
 (select count(*) from public.rotapark_account_deletion_requests where user_id=k)<>1 or
 (select count(*) from storage.objects)<>1 or not exists(select from storage.objects where owner_id=k::text)
 or exists(select from pg_constraint where not convalidated and conrelid in ('auth.sessions'::regclass,'auth.identities'::regclass))
 or not exists(select from pg_class where oid='storage.objects'::regclass and relrowsecurity)
 or not exists(select from pg_policies where schemaname='storage' and tablename='objects' and policyname='local_owner')
 or not exists(select from pg_trigger where tgrelid='auth.users'::regclass and tgname='rp_preview_restore_guard' and tgenabled='O')
 then raise exception 'restore integrity mismatch';end if;
end $$;
