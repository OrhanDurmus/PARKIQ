-- Run after both direct-access migrations, on Preview only.
-- The caller rolls back the synthetic users, sessions and erasure digest.
do $$
declare
  kept uuid := gen_random_uuid();
  erased uuid := gen_random_uuid();
  kept_session uuid := gen_random_uuid();
begin
  perform set_config('rp_test.kept', kept::text, true);
  perform set_config('rp_test.erased', erased::text, true);
  perform set_config('rp_test.kept_session', kept_session::text, true);

  insert into auth.users(id,aud,role,email)
    values (kept,'authenticated','authenticated','qa-direct-'||kept||'@example.invalid'),
           (erased,'authenticated','authenticated','qa-direct-'||erased||'@example.invalid');
  insert into auth.sessions(id,user_id) values (kept_session,kept);
  insert into rp_retention_preview.restore_guard(digest,until_at)
    values (sha256(convert_to(erased::text,'UTF8')),now()+interval '30 days');

  begin
    insert into auth.sessions(id,user_id) values (gen_random_uuid(),erased);
    raise exception 'erased user session unexpectedly created';
  exception when check_violation then
    if sqlerrm <> 'Erased account cannot receive a session' then raise; end if;
  end;

  delete from auth.users where id=erased;
  begin
    insert into auth.users(id,aud,role,email)
      values (erased,'authenticated','authenticated','qa-direct-'||erased||'@example.invalid');
    raise exception 'unlabelled erased user unexpectedly restored';
  exception when check_violation then
    if sqlerrm <> 'restore blocked' then raise; end if;
  end;

  if not exists (
    select from pg_roles r cross join lateral unnest(r.rolconfig) setting
    where r.rolname = 'authenticator' and setting = 'pgrst.db_pre_request=rp_preview_access.rp_preview_check_data_api_session'
  ) then raise exception 'Data API hook is not configured'; end if;

  if to_regprocedure('public.rp_preview_check_data_api_session()') is not null
     then raise exception 'Data API hook is exposed in the public schema'; end if;

  if (select count(*) from pg_policies
       where policyname in ('rp_preview_no_client_buckets','rp_preview_no_client_objects','rp_preview_no_client_messages')
         and permissive='RESTRICTIVE' and qual='false' and with_check='false'
         and cmd='ALL' and roles @> array['anon','authenticated']::name[]) <> 3
     then raise exception 'Expected three fail-closed Storage and Realtime policies'; end if;
end;
$$;

set local role authenticated;
do $$
declare
  kept text := current_setting('rp_test.kept');
  session_id text := current_setting('rp_test.kept_session');
  claims jsonb;
begin
  perform set_config('request.jwt.claims',jsonb_build_object('sub',kept,'session_id',session_id)::text,true);
  perform rp_preview_access.rp_preview_check_data_api_session();

  for claims in select * from (values
    (jsonb_build_object('sub',kept)),
    (jsonb_build_object('sub',kept,'session_id','malformed')),
    (jsonb_build_object('sub',kept,'session_id',gen_random_uuid())),
    (jsonb_build_object('sub',current_setting('rp_test.erased'),'session_id',session_id))
  ) v(claims) loop
    perform set_config('request.jwt.claims',claims::text,true);
    begin
      perform rp_preview_access.rp_preview_check_data_api_session();
      raise exception 'inactive session unexpectedly accepted';
    exception when insufficient_privilege then null;
    end;
  end loop;
end;
$$;
reset role;

set local role anon;
select rp_preview_access.rp_preview_check_data_api_session();
reset role;

set local role service_role;
select rp_preview_access.rp_preview_check_data_api_session();
reset role;
