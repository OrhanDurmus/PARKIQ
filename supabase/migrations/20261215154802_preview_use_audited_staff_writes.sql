-- Preview only. Preserve SHIELD's audited, serialized write path instead of
-- giving browser roles direct access to its lower-level mutations.
begin;

revoke execute on function public.rotapark_set_staff_role(text,text),
  public.rotapark_set_member_block_with_reason(uuid,boolean,text),
  public.rotapark_staff_member_task(text,text,text),
  public.rotapark_staff_unblock_member(text,text),
  public.rotapark_founder_set_role_permission(text,text,boolean)
from public, anon, authenticated;

create or replace function public.rotapark_founder_set_role_permission(
  p_role text, p_permission text, p_enabled boolean
) returns void language plpgsql security definer set search_path = '' as $function$
begin
  raise exception 'Use the audited founder permission operation' using errcode = '42501';
end;
$function$;

create or replace function public.rotapark_management_member_action(p_operation text, p_args jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  actor uuid := auth.uid();
begin
  -- The private functions expect a caller whose TOTP session has already
  -- been checked. Never accept an actor or assertion from the request body.
  if actor is null or public.rotapark_admin_has_aal2() is not true then
    raise exception 'Verified TOTP session required' using errcode = '42501';
  end if;
  if jsonb_typeof(p_args) is distinct from 'object' or octet_length(p_args::text) > 4096 then
    raise exception 'Invalid action arguments' using errcode = '22023';
  end if;
  case p_operation
    when 'set_role_permission' then
      return rotapark_founder_private.permissions(actor, p_operation, p_args);
    when 'set_member_block' then
      return rotapark_founder_private.run(actor, p_operation, p_args);
    when 'set_staff_role', 'member_task', 'unblock_member' then
      return rotapark_staff_private.run(actor, p_operation, p_args);
    else
      raise exception 'Invalid management operation' using errcode = '22023';
  end case;
end;
$function$;

revoke execute on function public.rotapark_management_member_action(text,jsonb) from public, anon;
grant execute on function public.rotapark_management_member_action(text,jsonb) to authenticated;
commit;
