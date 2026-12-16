-- Preview only. Restored rows are synthetic and never committed.
begin;
do $$
declare u uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); s uuid:=gen_random_uuid();
 d bytea:=sha256(convert_to(u::text,'UTF8')); meta jsonb:='{"rp_fixture":"delete-preview-v1"}';
begin
 insert into auth.users(id,email,raw_app_meta_data) select id,'qa-delete-'||id::text||'@example.invalid',meta from unnest(array[u,c]) id;
 insert into auth.sessions(id,user_id) values(s,u);
 insert into auth.identities(provider_id,user_id,identity_data,provider) values(u::text,u,jsonb_build_object('sub',u::text),'email');
 insert into auth.refresh_tokens(session_id,user_id,token) values(s,u::text,gen_random_uuid()::text);
 -- The old snapshot already contains the user. INSERT triggers alone cannot catch this.
 insert into rp_retention_preview.restore_guard(digest,until_at) values(d,now()+interval '30 days');
 if not exists(select from auth.users where id=u) then raise exception 'missing precondition'; end if;
 delete from auth.users a where a.id=u and a.email='qa-delete-'||u::text||'@example.invalid'
 and a.raw_app_meta_data=meta and exists(select from rp_retention_preview.restore_guard g where g.digest=sha256(convert_to(a.id::text,'UTF8')) and g.until_at>now());
 if exists(select from auth.users where id=u) or exists(select from auth.sessions where user_id=u) or exists(select from auth.identities where user_id=u) or exists(select from auth.refresh_tokens where session_id=s) or not exists(select from auth.users where id=c) then raise exception 'restore mismatch'; end if;
 begin
 insert into auth.users(id,raw_app_meta_data) values(u,meta);
 raise exception 'reactivation';
 exception when check_violation then if sqlerrm<>'restore blocked' then raise; end if; end;
end $$;
select 'preview auth rollback passed' as result;
rollback;