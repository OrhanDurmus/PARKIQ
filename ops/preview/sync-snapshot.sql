create or replace function public.rp_preview_sync_snapshot()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare header text:=current_setting('request.headers',true)::jsonb->>'x-rp-proof';
begin
 if encode(sha256(convert_to(header,'UTF8')),'hex') is distinct from 'VERIFIER' then raise insufficient_privilege; end if;
 if exists(select from rp_retention_preview.restore_guard g
 where g.until_at>now() and (not exists(select from rp_retention_preview.records r where r.kind='proof' and r.sample is null and r.event_at=g.until_at-interval '30 days')
 or exists(select from auth.users u where sha256(convert_to(u.id::text,'UTF8'))=g.digest)))
 or exists(select from rp_retention_preview.records r where kind='proof' and sample is null and event_at>now()-interval '30 days' and
 (select count(*) from rp_retention_preview.restore_guard g where g.until_at=r.event_at+interval '30 days')<>1)
 then raise exception 'unreconciled'; end if;
 return (select jsonb_agg(jsonb_build_object('r',r.receipt,'t',ceil(extract(epoch from r.event_at))::bigint,'d',encode(g.digest,'hex')) order by r.receipt)
 from rp_retention_preview.records r left join rp_retention_preview.restore_guard g on g.until_at=r.event_at+interval '30 days' and g.until_at>now()
 where r.kind='proof' and r.sample is null);
end $$;
revoke all on function public.rp_preview_sync_snapshot() from public,authenticated;
grant execute on function public.rp_preview_sync_snapshot() to anon;