alter table public.rotapark_account_deletion_requests add column window_start timestamptz not null default now(),add column attempts int not null default 1;
create function rp_retention_preview.limit_request() returns trigger language plpgsql set search_path='' as $$
begin
 if old.window_start+interval '15 minutes'<=clock_timestamp() then
   new.window_start:=clock_timestamp(); new.attempts:=1;
 elsif old.attempts>=5 then raise exception 'request limit' using errcode='P0001';
 else new.attempts:=old.attempts+1; end if;
 return new;
end $$;
revoke all on function rp_retention_preview.limit_request() from public,anon,authenticated,service_role;
create trigger limit_erasure before update of verified_at on public.rotapark_account_deletion_requests for each row execute function rp_retention_preview.limit_request();
create function public.rotapark_deletion_status() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('ticket',request_id,'received',requested_at,'due',requested_at+interval '7 days','status',case when kv_verified then 'verified' else 'pending' end)
 from public.rotapark_account_deletion_requests where user_id=auth.uid() and exists(select from auth.sessions s where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now()))
$$;
revoke all on function public.rotapark_deletion_status() from public,anon,authenticated,service_role;
grant execute on function public.rotapark_deletion_status() to authenticated;
notify pgrst,'reload schema';