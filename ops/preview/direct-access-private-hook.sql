-- Preview only. Keep the Data API pre-request function outside exposed schemas.
create schema rp_preview_access;
revoke all on schema rp_preview_access from public;
grant usage on schema rp_preview_access to anon, authenticated, service_role;

alter function public.rp_preview_check_data_api_session() set schema rp_preview_access;
alter role authenticator set pgrst.db_pre_request = 'rp_preview_access.rp_preview_check_data_api_session';

notify pgrst, 'reload config';
