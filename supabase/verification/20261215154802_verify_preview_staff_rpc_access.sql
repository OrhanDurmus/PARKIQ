-- Run only against the existing ROTAPARK Preview project after both Preview migrations.
-- All test identities, bans, role and audit rows are synthetic and rolled back.
begin;
set local lock_timeout = '4s';
set local statement_timeout = '12s';

do $fixtures$
declare
  ids jsonb := '{}'::jsonb;
  label text;
  id uuid;
begin
  foreach label in array array['admin', 'moderator', 'user', 'target'] loop
    id := gen_random_uuid();
    ids := ids || jsonb_build_object(label, id);
    insert into auth.users(id, aud, role, email, created_at, updated_at)
    values (id, 'authenticated', 'authenticated', 'audit-' || id || '@example.invalid', now(), now());
    if label in ('admin', 'moderator') then
      insert into public.rotapark_staff_roles(user_id, role) values (id, label);
    end if;
  end loop;
  perform set_config('rotapark.audit_ids', ids::text, true);
end;
$fixtures$;

set local role anon;
do $anonymous$
begin
  if has_function_privilege('anon', 'public.rotapark_management_member_action(text,jsonb)', 'EXECUTE') then
    raise exception 'Anonymous write adapter is open';
  end if;
  begin
    perform public.rotapark_list_staff();
    raise exception 'Anonymous list was allowed';
  exception when insufficient_privilege then null;
  end;
end;
$anonymous$;
reset role;

set local role authenticated;
do $matrix$
declare
  ids jsonb := current_setting('rotapark.audit_ids')::jsonb;
  caller text;
  assurance text;
  method text;
  expected boolean;
  target_id uuid := (ids->>'target')::uuid;
  target_email text := 'audit-' || target_id || '@example.invalid';
begin
  if has_function_privilege('authenticated', 'public.rotapark_set_staff_role(text,text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.rotapark_staff_member_task(text,text,text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.rotapark_staff_unblock_member(text,text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.rotapark_founder_set_role_permission(text,text,boolean)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.rotapark_set_member_block_with_reason(uuid,boolean,text)', 'EXECUTE') then
    raise exception 'A lower-level writer remains callable';
  end if;
  foreach caller in array array['admin', 'moderator', 'user'] loop
    foreach assurance in array array['aal1', 'aal2'] loop
      method := case assurance when 'aal2' then 'totp' else 'password' end;
      perform set_config('request.jwt.claims', jsonb_build_object(
        'sub', ids->>caller, 'role', 'authenticated', 'aal', assurance,
        'amr', jsonb_build_array(jsonb_build_object('method', method))
      )::text, true);
      expected := caller = 'admin' and assurance = 'aal2';
      begin
        perform 1 from public.rotapark_list_staff();
        if not expected then raise exception 'Staff listing was allowed for % %', caller, assurance; end if;
      exception when insufficient_privilege then
        if expected then raise; end if;
      end;
      begin
        perform 1 from public.rotapark_list_members(1, 1, target_email);
        raise exception 'Founder directory was allowed for % %', caller, assurance;
      exception when insufficient_privilege then null;
      end;
      begin
        perform public.rotapark_management_member_action('set_role_permission',
          jsonb_build_object('p_role','admin','p_permission','users.block','p_enabled',true,'p_reason','Synthetic audit'));
        raise exception 'Permission mutation was allowed for % %', caller, assurance;
      exception when insufficient_privilege then null;
      end;
      if assurance = 'aal1' and public.rotapark_staff_has_permission('users.block') is not false then
        raise exception 'AAL1 permission is enabled for %', caller;
      end if;
      if exists(select 1 from public.rotapark_staff_roles where user_id <> (ids->>caller)::uuid) then
        raise exception 'Role RLS leaked another account';
      end if;
    end loop;
  end loop;

  perform set_config('request.jwt.claims', jsonb_build_object(
    'sub', ids->>'admin', 'role', 'authenticated', 'aal', 'aal2',
    'amr', jsonb_build_array(jsonb_build_object('method', 'phone'))
  )::text, true);
  if public.rotapark_staff_has_permission('users.block') is not false then
    raise exception 'AAL2 without TOTP was granted';
  end if;

  perform set_config('request.jwt.claims', jsonb_build_object(
    'sub', ids->>'admin', 'role', 'authenticated', 'aal', 'aal2',
    'amr', jsonb_build_array(jsonb_build_object('method', 'totp'))
  )::text, true);
  if public.rotapark_staff_has_permission('users.block') is not true then
    raise exception 'Admin fixture requires the existing Preview users.block grant';
  end if;
  perform public.rotapark_management_member_action('member_task',
    jsonb_build_object('p_task','block','p_email',target_email,'p_reason','Synthetic audit'));
  if not exists(select 1 from public.rotapark_staff_blocked_members() rows where rows.user_id = target_id) then
    raise exception 'Synthetic member was not listed';
  end if;
  perform public.rotapark_management_member_action('unblock_member',
    jsonb_build_object('p_email',target_email,'p_reason','Synthetic audit rollback'));
  if exists(select 1 from public.rotapark_staff_blocked_members() rows where rows.user_id = target_id) then
    raise exception 'Synthetic member remained blocked';
  end if;
  perform public.rotapark_management_member_action('member_task',
    jsonb_build_object('p_task','appoint','p_email',target_email));
  perform public.rotapark_management_member_action('member_task',
    jsonb_build_object('p_task','remove','p_email',target_email));
end;
$matrix$;
reset role;

do $audit$
declare
  ids jsonb := current_setting('rotapark.audit_ids')::jsonb;
begin
  if not exists (
    select 1 from public.rotapark_member_unblock_audit
    where user_id = (ids->>'target')::uuid and unblocked_by = (ids->>'admin')::uuid
  ) then
    raise exception 'Unblocking did not create an audit record';
  end if;
end;
$audit$;
rollback;

select 'PASS: Preview RPC and RLS matrix; synthetic CRUD rolled back' as result;
