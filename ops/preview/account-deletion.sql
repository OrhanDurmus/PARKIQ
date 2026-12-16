create table public.rotapark_account_deletion_requests(
 user_id uuid primary key references auth.users(id) on delete cascade,
 request_id uuid unique not null default gen_random_uuid(),
 requested_at timestamptz not null default now()
);
alter table public.rotapark_account_deletion_requests enable row level security;
revoke all on public.rotapark_account_deletion_requests from public,anon,authenticated,service_role;

create function public.rotapark_request_account_deletion() returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); ticket uuid;
begin
 if u is null or not exists(select 1 from auth.sessions where user_id=u and id=(auth.jwt()->>'session_id')::uuid and created_at>now()-interval '10 minutes')
 then raise insufficient_privilege; end if;
 perform 1 from auth.users where id=u and email=('qa-delete-'||u::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or exists(select 1 from public.rotapark_staff_roles where user_id=u or assigned_by=u)
 or exists(select 1 from public.rotapark_member_bans where user_id=u or blocked_by=u)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=u or updated_by=u)
 or exists(select 1 from public.rotapark_role_audit where actor_id=u or target_id=u)
 or exists(select 1 from storage.objects where owner_id=u::text)
 then raise insufficient_privilege;end if;
 insert into public.rotapark_account_deletion_requests(user_id) values(u) on conflict do nothing;
 select request_id into strict ticket from public.rotapark_account_deletion_requests where user_id=u;
 return ticket;
end $$;
revoke all on function public.rotapark_request_account_deletion() from public,anon,authenticated,service_role;
grant execute on function public.rotapark_request_account_deletion() to authenticated;

create function public.rotapark_finish_account_deletion(subject uuid,ticket uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from auth.users where id=subject and email=('qa-delete-'||subject::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or not exists(select 1 from public.rotapark_account_deletion_requests where user_id=subject and request_id=ticket)
 or exists(select 1 from public.rotapark_staff_roles where user_id=subject or assigned_by=subject)
 or exists(select 1 from public.rotapark_member_bans where user_id=subject or blocked_by=subject)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=subject or updated_by=subject)
 or exists(select 1 from public.rotapark_role_audit where actor_id=subject or target_id=subject)
 or exists(select 1 from storage.objects where owner_id=subject::text)
 then raise insufficient_privilege; end if;
 delete from auth.users where id=subject;
 return found;
end $$;
revoke all on function public.rotapark_finish_account_deletion(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.rotapark_finish_account_deletion(uuid,uuid) to service_role;
notify pgrst,'reload schema';