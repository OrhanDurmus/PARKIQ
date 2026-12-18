-- Preview only. Keep protected traffic closed while reverting a failed rollout.
-- The RP-8 erasure ledger, proof functions and data remain in place.
begin;

do $$
begin
  if not exists (
    select from pg_roles r cross join lateral unnest(r.rolconfig) setting
    where r.rolname = 'authenticator' and setting = 'pgrst.db_pre_request=rp_preview_access.rp_preview_check_data_api_session'
  ) then raise exception 'Unexpected Data API hook; inspect before rollback'; end if;
end;
$$;

alter role authenticator reset pgrst.db_pre_request;
drop function rp_preview_access.rp_preview_check_data_api_session();
drop schema rp_preview_access;
drop trigger rp_preview_reject_restored_session on auth.sessions;
drop function rp_retention_preview.reject_restored_session();

drop trigger rp_preview_restore_guard on auth.users;
create trigger rp_preview_restore_guard
before insert on auth.users
for each row when (new.raw_app_meta_data ->> 'rp_fixture' = 'delete-preview-v1')
execute function rp_retention_preview.reject_restore();

drop policy rp_preview_no_client_buckets on storage.buckets;
drop policy rp_preview_no_client_objects on storage.objects;
drop policy rp_preview_no_client_messages on realtime.messages;

notify pgrst, 'reload config';
commit;
