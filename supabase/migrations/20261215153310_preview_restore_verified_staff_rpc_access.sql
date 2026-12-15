-- Preview only. Refuse to expose functions whose reviewed security bodies changed.
begin;

do $preflight$
declare
  reviewed record;
  found_proc pg_catalog.pg_proc%rowtype;
begin
  for reviewed in select * from (values
    ('public.rotapark_admin_has_aal2()', '45364a10e4c82649bca93ea3b2adda55'),
    ('public.rotapark_admin_is_founder()', '7703107e7ed7d335714cbcc03826beab'),
    ('public.rotapark_audit_staff_changes()', '5b0c14f97e66e2d62b0101fb78c62634'),
    ('public.rotapark_find_user(text)', '212808a987e047b25c0dc91d298958e7'),
    ('public.rotapark_founder_ban_reason(uuid)', '6c65acc6deb6c0c46aacffc9bbc5ed44'),
    ('public.rotapark_founder_get_permission_audit(integer)', '8d10bab33755ffb1d447006cb9c46b01'),
    ('public.rotapark_founder_get_role_permissions()', 'c357b7c4d40399077887227e2ac68b22'),
    ('public.rotapark_founder_set_role_permission(text,text,boolean)', '0ca4fa03f61efbaae2f193eb488ee332'),
    ('public.rotapark_guard_founder()', 'da8ab5f6eb089d323a36a79d2c2a3c19'),
    ('public.rotapark_list_members(integer,integer,text)', '4632120dca870ebca6b1003674c7b1b4'),
    ('public.rotapark_list_role_audit()', 'ba2e427aacade3595c2c31996f263083'),
    ('public.rotapark_list_staff()', 'ef5c7b4adb217b2aec4c2fb309e9839f'),
    ('public.rotapark_member_blocked()', '97787b5c14f9145c29cdb69b6486200a'),
    ('public.rotapark_my_role()', '8a2af8a60243ef6c10c9cb22d8d85d0c'),
    ('public.rotapark_set_member_block_with_reason(uuid,boolean,text)', 'bd208e92d5e66f7cccf9458cb7fab005'),
    ('public.rotapark_set_staff_role(text,text)', 'ed3a33a72a9def453690687fefd8eb8e'),
    ('public.rotapark_staff_blocked_members()', '2c2722b87a670e6407204d500aff5d6d'),
    ('public.rotapark_staff_has_permission(text)', '440488865ceb9ee4e680c3ccdcaae27b'),
    ('public.rotapark_staff_member_task(text,text,text)', 'b285dfef14800f6a6805d989c1af98ee'),
    ('public.rotapark_staff_unblock_member(text,text)', 'fc4903c6ca111c9caee6e32718e0a1c8')
  ) as expected(signature, fingerprint)
  loop
    select * into found_proc
    from pg_catalog.pg_proc
    where oid = pg_catalog.to_regprocedure(reviewed.signature);

    if not found or found_proc.prosecdef is not true
      or found_proc.proconfig is distinct from array['search_path=""']
      or pg_catalog.md5(replace(found_proc.prosrc, chr(13), '')) is distinct from reviewed.fingerprint then
      raise exception 'Unreviewed staff function: %', reviewed.signature;
    end if;
  end loop;
end;
$preflight$;

-- The Preview legacy stub deliberately rejects writes. Restore the audited
-- role-scope operation, protected by the same founder + verified TOTP guard as its reads.
create or replace function public.rotapark_founder_set_role_permission(
  p_role text, p_permission text, p_enabled boolean
) returns void language plpgsql security definer set search_path = '' as $permission$
declare
  previous_enabled boolean;
begin
  if public.rotapark_admin_is_founder() is not true then
    raise exception 'permission_denied' using errcode = '42501';
  end if;
  if p_role is null or p_role not in ('admin', 'moderator')
    or p_permission is null or p_permission not in (
      'parking_reports.read', 'parking_reports.moderate', 'support.read', 'support.reply',
      'users.block', 'announcements.publish', 'staff.moderators.manage', 'parking_records.edit'
    ) or p_enabled is null then
    raise exception 'invalid_permission' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_role || ':' || p_permission, 0));
  select enabled into previous_enabled
  from public.rotapark_staff_role_permissions
  where staff_role = p_role and permission_key = p_permission
  for update;

  insert into public.rotapark_staff_role_permissions(staff_role, permission_key, enabled, updated_by)
  values (p_role, p_permission, p_enabled, auth.uid())
  on conflict (staff_role, permission_key) do update
  set enabled = excluded.enabled, updated_at = now(), updated_by = excluded.updated_by;

  insert into public.rotapark_staff_permission_audit
    (actor_id, target_role, permission_key, previous_enabled, new_enabled)
  values (auth.uid(), p_role, p_permission, previous_enabled, p_enabled);
end;
$permission$;

-- Only browser operations with reviewed role and assurance checks.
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
from public, anon;

grant execute on function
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
to authenticated;

commit;
