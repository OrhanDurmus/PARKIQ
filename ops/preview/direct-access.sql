-- Apply only to the existing rotapark-preview project (dwlphvkcmvuroljxcdnq).
-- Keep the server-authenticated RP-8 witness and cron endpoints unchanged.

create or replace function public.rp_preview_check_data_api_session()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  claims jsonb;
  subject_id uuid;
  session_id uuid;
begin
  if current_setting('role', true) is distinct from 'authenticated' then
    return;
  end if;

  claims := auth.jwt();
  begin
    subject_id := (claims ->> 'sub')::uuid;
    session_id := (claims ->> 'session_id')::uuid;
  exception when invalid_text_representation then
    raise insufficient_privilege using message = 'Active session required';
  end;

  if not exists (
    select from auth.sessions s
    join auth.users u on u.id = s.user_id
    where s.id = session_id and u.id = subject_id
      and (s.not_after is null or s.not_after > now())
      and (u.banned_until is null or u.banned_until <= now())
      and u.deleted_at is null
  ) or exists (
    select from rp_retention_preview.restore_guard g
    where g.digest = sha256(convert_to(subject_id::text, 'UTF8')) and g.until_at > now()
  ) then
    raise insufficient_privilege using message = 'Active session required';
  end if;
end;
$$;

revoke all on function public.rp_preview_check_data_api_session() from public;
grant execute on function public.rp_preview_check_data_api_session() to anon, authenticated, service_role;

-- Set the hook only if the project is still using the inventoried default.
do $$
begin
  if exists (
    select from pg_db_role_setting s
    join pg_roles r on r.oid = s.setrole
    cross join lateral unnest(s.setconfig) setting
    where r.rolname = 'authenticator' and setting like 'pgrst.db_pre_request=%'
      and setting <> 'pgrst.db_pre_request=public.rp_preview_check_data_api_session'
  ) then
    raise exception 'Existing Data API pre-request hook must be retained';
  end if;
end;
$$;

alter role authenticator set pgrst.db_pre_request = 'public.rp_preview_check_data_api_session';

-- Enforce the existing erasure digest for every Auth insertion, including imports
-- which may omit the original test metadata.
drop trigger rp_preview_restore_guard on auth.users;
create trigger rp_preview_restore_guard
before insert or update of id on auth.users
for each row execute function rp_retention_preview.reject_restore();

create or replace function rp_retention_preview.reject_restored_session()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select from rp_retention_preview.restore_guard g
    where g.digest = sha256(convert_to(new.user_id::text, 'UTF8')) and g.until_at > now()
  ) then
    raise check_violation using message = 'Erased account cannot receive a session';
  end if;
  return new;
end;
$$;

revoke all on function rp_retention_preview.reject_restored_session() from public, anon, authenticated;
create trigger rp_preview_reject_restored_session
before insert or update on auth.sessions
for each row execute function rp_retention_preview.reject_restored_session();

-- These surfaces have no application callers or Preview objects. Keep existing
-- policies in place for rollback and disallow client access in addition to them.
create policy rp_preview_no_client_buckets on storage.buckets
as restrictive for all to anon, authenticated using (false) with check (false);
create policy rp_preview_no_client_objects on storage.objects
as restrictive for all to anon, authenticated using (false) with check (false);
create policy rp_preview_no_client_messages on realtime.messages
as restrictive for all to anon, authenticated using (false) with check (false);

notify pgrst, 'reload config';
