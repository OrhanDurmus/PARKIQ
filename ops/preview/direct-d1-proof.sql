-- Activate on rotapark-preview only after the Pages RPC routes are verified.
begin;

create function rp_preview_access.require_d1_checkpoint()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  headers jsonb;
  witness jsonb;
  manifest text;
begin
  perform rp_preview_access.rp_preview_check_data_api_session();
  if current_setting('role', true) is distinct from 'authenticated' then
    return;
  end if;

  headers := nullif(current_setting('request.headers', true), '')::jsonb;
  if coalesce(headers->>'x-rp-checkpoint', '') !~ '^[a-f0-9]{64}$' then
    raise insufficient_privilege using message = 'Independent erasure proof required';
  end if;

  -- This private-server handshake verifies the existing D1 secret before reading
  -- the witness. Compare the manifest again after Pages last checked D1.
  witness := public.rp_preview_sync_snapshot();
  if witness is null or jsonb_array_length(witness) not between 1 and 500 then
    raise insufficient_privilege using message = 'Independent erasure proof required';
  end if;

  select string_agg((row->>'r')||':'||coalesce(row->>'d','-'), E'\n' order by (row->>'r') collate "C")
  into manifest from jsonb_array_elements(witness) as row;
  if encode(sha256(convert_to(manifest, 'UTF8')), 'hex') is distinct from headers->>'x-rp-checkpoint' then
    raise insufficient_privilege using message = 'Independent erasure proof required';
  end if;
end;
$$;

revoke all on function rp_preview_access.require_d1_checkpoint() from public;
grant execute on function rp_preview_access.require_d1_checkpoint() to anon, authenticated, service_role;

do $$
begin
  if not exists (
    select from pg_roles r cross join lateral unnest(r.rolconfig) setting
    where r.rolname = 'authenticator'
      and setting = 'pgrst.db_pre_request=rp_preview_access.rp_preview_check_data_api_session'
  ) then raise exception 'Expected Preview session check is missing'; end if;
end;
$$;

alter role authenticator set pgrst.db_pre_request = 'rp_preview_access.require_d1_checkpoint';
notify pgrst, 'reload config';
commit;
