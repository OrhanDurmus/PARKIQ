create extension if not exists pg_cron;
create schema rp_retention_preview;
revoke all on schema rp_retention_preview from public,anon,authenticated,service_role;
create table rp_retention_preview.rules(kind text primary key, lifetime interval not null);
insert into rp_retention_preview.rules values ('support',interval '90 days'),('appeal',interval '180 days'),('security',interval '90 days'),('audit',interval '180 days'),('ban',interval '90 days'),('proof',interval '3 years'),('backup',interval '30 days'),('street',interval '2 hours'),('history',interval '90 days'),('seen',interval '90 days'),('rate',interval '2 minutes'),('hour',interval '1 hour');
create table rp_retention_preview.records(receipt uuid primary key default gen_random_uuid(),kind text references rp_retention_preview.rules not null, event_at timestamptz, sample text check(sample in ('expired','fresh','open','held')),hold boolean not null default false);
create table rp_retention_preview.restore_guard(digest bytea primary key,until_at timestamptz not null);
create function rp_retention_preview.sweep() returns void language plpgsql set search_path='' as $$
begin
 delete from rp_retention_preview.records a using rp_retention_preview.rules b where a.kind=b.kind and not a.hold and a.event_at+b.lifetime<=now();
 delete from rp_retention_preview.restore_guard where until_at<=now();
end $$;
revoke all on function rp_retention_preview.sweep() from public,anon,authenticated,service_role;
create function rp_retention_preview.reject_restore() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from rp_retention_preview.restore_guard where digest=sha256(convert_to(new.id::text,'UTF8')) and until_at>now()) then raise exception 'restore blocked' using errcode='23514';end if;
 return new;
end $$;
revoke all on function rp_retention_preview.reject_restore() from public,anon,authenticated,service_role;
create trigger rp_preview_restore_guard before insert on auth.users for each row when (new.raw_app_meta_data->>'rp_fixture'='delete-preview-v1') execute function rp_retention_preview.reject_restore();
alter table public.rotapark_account_deletion_requests add column verified_at timestamptz default now(), add column verified_session uuid, add column kv_verified boolean not null default false;
create function public.rotapark_confirm_kv_erasure(subject uuid,ticket uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 update public.rotapark_account_deletion_requests set kv_verified=true where user_id=subject and request_id=ticket and verified_at>now()-interval '10 minutes';
 return found;
end $$;
revoke all on function public.rotapark_confirm_kv_erasure(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.rotapark_confirm_kv_erasure(uuid,uuid) to service_role;
create or replace function public.rotapark_request_account_deletion() returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); ticket uuid;
begin
 if u is null or not exists(select 1 from auth.sessions where user_id=u and id=(auth.jwt()->>'session_id')::uuid and (not_after is null or not_after>now()) and created_at>now()-interval '10 minutes')
 then raise insufficient_privilege; end if;
 perform 1 from auth.users where id=u and email=('qa-delete-'||u::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or exists(select 1 from public.rotapark_staff_roles where user_id=u or assigned_by=u)
 or exists(select 1 from public.rotapark_member_bans where user_id=u or blocked_by=u)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=u or updated_by=u)
 or exists(select 1 from public.rotapark_role_audit where actor_id=u or target_id=u)
 or exists(select from public.rotapark_member_unblock_audit where user_id=u or unblocked_by=u)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=u or target_user_id=u)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=u)
 or exists(select from public.rotapark_shield_events where actor=u)
 or exists(select from rotapark_shield_private.management_writes where actor=u or reconciled_by::text=u::text)
 or exists(select from storage.objects where owner_id=u::text)
 then raise insufficient_privilege;end if;
 if exists(select from auth.mfa_factors where user_id=u and status='verified') and (auth.jwt()->>'aal') is distinct from 'aal2' then raise insufficient_privilege;end if;
 insert into public.rotapark_account_deletion_requests(user_id,verified_session) values(u,(auth.jwt()->>'session_id')::uuid) on conflict(user_id) do update set kv_verified=false,verified_at=clock_timestamp(),verified_session=(auth.jwt()->>'session_id')::uuid;
 select request_id into strict ticket from public.rotapark_account_deletion_requests where user_id=u;
 return ticket;
end $$;
revoke all on function public.rotapark_request_account_deletion() from public,anon,authenticated,service_role;
grant execute on function public.rotapark_request_account_deletion() to authenticated;

create or replace function public.rotapark_finish_account_deletion(subject uuid,ticket uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from auth.users where id=subject and email=('qa-delete-'||subject::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or not exists(select 1 from public.rotapark_account_deletion_requests where user_id=subject and request_id=ticket and kv_verified and verified_at>now()-interval '10 minutes' and exists(select from auth.sessions where id=verified_session and user_id=subject and (not_after is null or not_after>now())))
 or exists(select 1 from public.rotapark_staff_roles where user_id=subject or assigned_by=subject)
 or exists(select 1 from public.rotapark_member_bans where user_id=subject or blocked_by=subject)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=subject or updated_by=subject)
 or exists(select 1 from public.rotapark_role_audit where actor_id=subject or target_id=subject)
 or exists(select from public.rotapark_member_unblock_audit where user_id=subject or unblocked_by=subject)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=subject or target_user_id=subject)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=subject)
 or exists(select from public.rotapark_shield_events where actor=subject)
 or exists(select from rotapark_shield_private.management_writes where actor=subject or reconciled_by::text=subject::text)
 or exists(select from storage.objects where owner_id=subject::text)
 then raise insufficient_privilege; end if;
 insert into rp_retention_preview.records(receipt,kind,event_at) values(ticket,'proof',now());
 insert into rp_retention_preview.restore_guard values(sha256(convert_to(subject::text,'UTF8')),now()+interval '30 days');
 delete from auth.users where id=subject;
 return found;
end $$;
revoke all on function public.rotapark_finish_account_deletion(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.rotapark_finish_account_deletion(uuid,uuid) to service_role;
notify pgrst,'reload schema';
select cron.schedule('rp-preview-retention','17 2 * * *','select rp_retention_preview.sweep()');