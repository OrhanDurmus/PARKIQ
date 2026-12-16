-- Preview only. Empty relation, no command data stored and no callable public routine.
create view public.rp_preview_parking_389 with (security_invoker=true) as
select null::uuid actor, null::uuid operation_id, null::text fingerprint,
       null::text phase, null::jsonb result where false;
revoke all on public.rp_preview_parking_389 from public,anon,authenticated,service_role;
grant insert(actor,operation_id,fingerprint,phase), select(result)
 on public.rp_preview_parking_389 to service_role;

create function rotapark_shield_private.preview_parking_389() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  w rotapark_shield_private.management_writes%rowtype;
  saved text[];
begin
  if current_setting('role',true) is distinct from 'service_role'
     or new.actor is null or new.operation_id is null
     or new.fingerprint is null or new.fingerprint !~ '^[0-9a-f]{64}$' then
    raise insufficient_privilege;
  end if;
  saved := rotapark_shield_private.use_actor(new.actor);
  if public.rotapark_admin_is_founder() is not true or
     public.rotapark_staff_has_permission('parking_reports.moderate') is not true then
    raise insufficient_privilege;
  end if;
  perform rotapark_shield_private.restore_actor(saved);
  if new.phase='admit' then
    new.result := rotapark_shield_private.management_write('staff',new.actor,new.operation_id,
      'parking-review',new.fingerprint,null);
    return new;
  end if;
  select * into strict w from rotapark_shield_private.management_writes
   where actor=new.actor and operation_id=new.operation_id and operation='parking-review'
     and fingerprint=new.fingerprint for update;
  if new.phase='resolve' and w.state in ('running','uncertain') then
    perform rotapark_shield_private.resolve_management_write(new.actor,new.operation_id,true,
      'D1 primary verified report, unique audit, actor, decision, UUID and SHA256');
  elsif new.phase in ('commit','missing','uncertain') and w.state='running' then
    perform rotapark_shield_private.management_write('staff',new.actor,new.operation_id,
      'parking-review',new.fingerprint,case new.phase when 'commit' then 200 when 'missing' then 404 else 503 end);
  elsif new.phase not in ('read','resolve','commit','missing','uncertain') or new.phase is null then
    raise invalid_parameter_value;
  end if;
  select jsonb_build_object('state',state,'status',response_status) into strict new.result
    from rotapark_shield_private.management_writes where actor=new.actor and operation_id=new.operation_id;
  return new;
end $$;
revoke all on function rotapark_shield_private.preview_parking_389() from public,anon,authenticated,service_role;
create trigger preview_parking_389 instead of insert on public.rp_preview_parking_389
 for each row execute function rotapark_shield_private.preview_parking_389();
notify pgrst,'reload schema';
