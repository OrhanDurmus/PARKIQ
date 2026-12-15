-- Emergency rollback: keep reviewed lower-level writers private.
begin;
revoke execute on function public.rotapark_management_member_action(text,jsonb) from public, anon, authenticated;
commit;
