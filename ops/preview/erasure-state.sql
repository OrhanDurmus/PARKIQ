create or replace function public.rp_preview_erasure_state(ticket uuid, fingerprint text)
returns text language sql stable security definer set search_path='' as $$
select case
when fingerprint is null or fingerprint !~ '^[a-f0-9]{64}$' then 'invalid'
when exists(select from auth.users u where encode(sha256(convert_to(u.id::text,'UTF8')),'hex')=fingerprint)
 then 'present'
when exists(select from rp_retention_preview.records r join rp_retention_preview.restore_guard g on g.until_at=r.event_at+interval '30 days'
 where r.kind='proof' and r.receipt=ticket and g.digest=decode(fingerprint,'hex')) then 'verified'
else 'unknown' end
$$;
revoke all on function public.rp_preview_erasure_state(uuid,text) from public,anon,authenticated;
grant execute on function public.rp_preview_erasure_state(uuid,text) to service_role;