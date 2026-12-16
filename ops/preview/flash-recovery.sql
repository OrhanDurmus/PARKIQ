-- Only unresolved plans live here. No client or service key can read this table.
create table rotapark_shield_private.flash_pending(
 actor uuid not null, operation_id uuid primary key, intent jsonb not null,
 snapshot jsonb, lease uuid not null, deadline timestamptz not null
);
revoke all on rotapark_shield_private.flash_pending from public,anon,authenticated,service_role;
create view public.rp_preview_flash_389 with (security_invoker=true) as
 select null::uuid actor,null::uuid operation_id,null::text fingerprint,null::text phase,
 null::text operation,null::uuid lease,null::jsonb payload,null::jsonb result where false;
revoke all on public.rp_preview_flash_389 from public,anon,authenticated,service_role;
grant insert(actor,operation_id,fingerprint,phase,operation,lease,payload),select(result)
 on public.rp_preview_flash_389 to service_role;
create function rotapark_shield_private.flash_command_389() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 j rotapark_shield_private.flash_pending%rowtype;
 w rotapark_shield_private.management_writes%rowtype;
 a jsonb;
begin
 if current_setting('role',true) is distinct from 'service_role' or new.lease is null
    or new.operation is null or new.operation not in ('announce-publish','announce-remove')
    or new.phase is null or new.phase not in ('claim','plan','uncertain','finish','cancel')
    or new.actor is null or new.operation_id is null or new.fingerprint is null then
   raise insufficient_privilege;
 end if;
 if new.phase='claim' then
   a:=rotapark_shield_private.management_write('staff',new.actor,new.operation_id,new.operation,new.fingerprint,null);
   if a->>'state'='admitted' then
     insert into rotapark_shield_private.flash_pending values
      (new.actor,new.operation_id,new.payload,null,new.lease,clock_timestamp()+interval '45 seconds');
   elsif a->>'state' not in ('running','uncertain') then
     new.result:=a; return new;
   end if;
 end if;
 select * into strict w from rotapark_shield_private.management_writes
  where actor=new.actor and operation_id=new.operation_id and fingerprint=new.fingerprint
    and operation=new.operation and state in ('running','uncertain') for update;
 select * into strict j from rotapark_shield_private.flash_pending
  where actor=new.actor and operation_id=new.operation_id for update;
 if new.phase='claim' then
   if j.intent is distinct from new.payload then raise invalid_parameter_value; end if;
   if j.deadline>clock_timestamp() and j.lease<>new.lease then
     new.result:='{"state":"leased"}'; return new;
   end if;
   update rotapark_shield_private.flash_pending set lease=new.lease,
     deadline=clock_timestamp()+interval '45 seconds' where operation_id=j.operation_id;
   new.result:=jsonb_build_object('state','claimed','plan',j.snapshot,'prior',w.state,
     'started',floor(extract(epoch from w.accepted_at)*1000)::bigint);
   return new;
 end if;
 if j.lease<>new.lease or j.deadline<=clock_timestamp() then raise insufficient_privilege; end if;
 if new.phase='plan' then
   if j.snapshot is not null or jsonb_typeof(new.payload) is distinct from 'object' then raise invalid_parameter_value; end if;
   update rotapark_shield_private.flash_pending set snapshot=new.payload where operation_id=j.operation_id;
   new.result:='{"state":"saved"}';return new;
 elsif new.phase='uncertain' then
   if w.state='running' then
     perform rotapark_shield_private.management_write('staff',new.actor,new.operation_id,new.operation,new.fingerprint,503);
   end if;
   update rotapark_shield_private.flash_pending set deadline=clock_timestamp() where operation_id=j.operation_id;
   new.result:='{"state":"uncertain"}';return new;
 elsif new.phase='cancel' and j.snapshot is not null then
   raise invalid_parameter_value;
 elsif new.phase='finish' and j.snapshot is null then
   raise invalid_parameter_value;
 end if;
 if w.state='uncertain' then
   perform rotapark_shield_private.resolve_management_write(new.actor,new.operation_id,new.phase='finish',
     case when new.phase='finish' then 'Verified KV current, history and previous item after recovery' else 'Edit conflict before any KV effect' end);
 else
   perform rotapark_shield_private.management_write('staff',new.actor,new.operation_id,new.operation,new.fingerprint,
      case when new.phase='finish' then 200 else 499 end);
 end if;
 delete from rotapark_shield_private.flash_pending where operation_id=j.operation_id;
 select jsonb_build_object('state',state,'status',response_status) into strict new.result
  from rotapark_shield_private.management_writes where actor=new.actor and operation_id=new.operation_id;
 return new;
end $$;
revoke all on function rotapark_shield_private.flash_command_389() from public,anon,authenticated,service_role;
create trigger flash_command_389 instead of insert on public.rp_preview_flash_389
 for each row execute function rotapark_shield_private.flash_command_389();
notify pgrst,'reload schema';
