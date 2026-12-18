-- Preview only. Quarantine protected traffic before removing the D1 requirement.
begin;

do $$
begin
  if not exists (
    select from pg_roles r cross join lateral unnest(r.rolconfig) setting
    where r.rolname = 'authenticator'
      and setting = 'pgrst.db_pre_request=rp_preview_access.require_d1_checkpoint'
  ) then raise exception 'Unexpected Data API hook; inspect before rollback'; end if;
end;
$$;

alter role authenticator set pgrst.db_pre_request = 'rp_preview_access.rp_preview_check_data_api_session';
drop function rp_preview_access.require_d1_checkpoint();
notify pgrst, 'reload config';
commit;
