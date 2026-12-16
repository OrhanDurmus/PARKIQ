create table rp_retention_preview.fixture_scope(source text,pk bigint,stamp bytea not null,held boolean default false,primary key(source,pk));
revoke all on rp_retention_preview.fixture_scope from public,anon,authenticated,service_role;
create function rp_retention_preview.sweep_audits() returns void language plpgsql set search_path='' as $$
begin
with gone as (delete from public.rotapark_role_audit a using rp_retention_preview.fixture_scope b where b.source='rotapark_role_audit' and a.id=b.pk and b.held=false and a.occurred_at<=now()-interval '180 days' and sha256(convert_to(to_jsonb(a)::text,'UTF8'))=b.stamp returning a.id)
delete from rp_retention_preview.fixture_scope where source='rotapark_role_audit' and pk in (select id from gone);
with gone as (delete from public.rotapark_staff_permission_audit a using rp_retention_preview.fixture_scope b where b.source='rotapark_staff_permission_audit' and a.id=b.pk and b.held=false and a.created_at<=now()-interval '180 days' and sha256(convert_to(to_jsonb(a)::text,'UTF8'))=b.stamp returning a.id)
delete from rp_retention_preview.fixture_scope where source='rotapark_staff_permission_audit' and pk in (select id from gone);
with gone as (delete from public.rotapark_member_unblock_audit a using rp_retention_preview.fixture_scope b where b.source='rotapark_member_unblock_audit' and a.id=b.pk and b.held=false and a.unblocked_at<=now()-interval '90 days' and sha256(convert_to(to_jsonb(a)::text,'UTF8'))=b.stamp returning a.id)
delete from rp_retention_preview.fixture_scope where source='rotapark_member_unblock_audit' and pk in (select id from gone);
with gone as (delete from public.rotapark_shield_events a using rp_retention_preview.fixture_scope b where b.source='rotapark_shield_events' and a.revision=b.pk and b.held=false and a.occurred_at<=now()-interval '90 days' and sha256(convert_to(to_jsonb(a)::text,'UTF8'))=b.stamp returning a.revision)
delete from rp_retention_preview.fixture_scope where source='rotapark_shield_events' and pk in (select revision from gone);
end $$;
revoke all on function rp_retention_preview.sweep_audits() from public,anon,authenticated,service_role;
select cron.schedule('rp-preview-audit-fixtures','18 2 * * *','select rp_retention_preview.sweep_audits()');