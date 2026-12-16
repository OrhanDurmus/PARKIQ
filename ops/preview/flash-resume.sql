-- Service-only lookup. Never claim another actor's work or resume isolated QA jobs.
create view public.rp_preview_flash_resume_389 with (security_invoker=true) as
 select null::uuid actor,null::jsonb result where false;
revoke all on public.rp_preview_flash_resume_389 from public,anon,authenticated,service_role;
grant insert(actor),select(result) on public.rp_preview_flash_resume_389 to service_role;
create function rotapark_shield_private.flash_resume_389() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if current_setting('role',true) is distinct from 'service_role' or new.actor is null then
   raise insufficient_privilege;
 end if;
 select jsonb_build_object('state','pending','id',j.operation_id,'intent',j.intent)
 into new.result from rotapark_shield_private.flash_pending j
 join rotapark_shield_private.management_writes w using(actor,operation_id)
 where j.actor=new.actor and w.state in ('running','uncertain')
 and w.resource_group='announcements' and w.operation in ('announce-publish','announce-remove')
 and j.intent->>'scope'='preview' limit 1;
 new.result:=coalesce(new.result,'{"state":"idle"}'::jsonb);
 return new;
end $$;
revoke all on function rotapark_shield_private.flash_resume_389() from public,anon,authenticated,service_role;
create trigger flash_resume_389 instead of insert on public.rp_preview_flash_resume_389
 for each row execute function rotapark_shield_private.flash_resume_389();
notify pgrst,'reload schema';
