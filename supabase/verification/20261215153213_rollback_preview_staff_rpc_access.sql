-- Preview rollback for 20261215153213. Applied permission edits and their audit entries are retained.
begin;
revoke execute on function
  public.rotapark_find_user(text),
  public.rotapark_founder_ban_reason(uuid),
  public.rotapark_founder_get_permission_audit(integer),
  public.rotapark_founder_get_role_permissions(),
  public.rotapark_founder_set_role_permission(text,text,boolean),
  public.rotapark_list_members(integer,integer,text),
  public.rotapark_list_role_audit(),
  public.rotapark_list_staff(),
  public.rotapark_set_member_block_with_reason(uuid,boolean,text),
  public.rotapark_set_staff_role(text,text),
  public.rotapark_staff_blocked_members(),
  public.rotapark_staff_member_task(text,text,text),
  public.rotapark_staff_unblock_member(text,text)
from public, anon, authenticated;

create or replace function public.rotapark_founder_set_role_permission(
  p_role text, p_permission text, p_enabled boolean
) returns void language plpgsql security definer set search_path = '' as $function$
begin
  raise exception 'Use the audited founder permission operation' using errcode = '42501';
end;
$function$;
commit;
