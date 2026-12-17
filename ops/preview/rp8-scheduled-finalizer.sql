-- Existing Preview only. App must already ship the server proof header.
BEGIN;
CREATE TABLE rp_retention_preview.rp8_intent (
 ticket uuid PRIMARY KEY, subject uuid UNIQUE, authorized_at timestamptz NOT NULL,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','processing','auth_done','done')),
 lease uuid, lease_until timestamptz, finished_at timestamptz,
 CHECK((state='done' AND subject IS NULL AND finished_at IS NOT NULL) OR (state<>'done' AND subject IS NOT NULL)));
ALTER TABLE rp_retention_preview.rp8_intent ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON rp_retention_preview.rp8_intent FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION rp_retention_preview.rp8_gateway_proof() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM public.rp_preview_sync_snapshot();
END $$;
REVOKE ALL ON FUNCTION rp_retention_preview.rp8_gateway_proof() FROM PUBLIC,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION public.rotapark_request_account_deletion()
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); ticket uuid;
begin
 perform rp_retention_preview.rp8_gateway_proof();
 if u is null or not exists(select 1 from auth.sessions where user_id=u and id=(auth.jwt()->>'session_id')::uuid and (not_after is null or not_after>now()) and created_at>now()-interval '10 minutes')
 then raise insufficient_privilege; end if;
 perform 1 from auth.users where id=u and email=('qa-delete-'||u::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' for update;
 if not found or exists(select 1 from public.rotapark_staff_roles where user_id=u or assigned_by=u)
 or exists(select 1 from public.rotapark_member_bans where user_id=u or blocked_by=u)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=u or updated_by=u)
 or exists(select 1 from public.rotapark_role_audit where actor_id=u or target_id=u)
 or exists(select from public.rotapark_member_unblock_audit where user_id=u or unblocked_by=u)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=u or target_user_id=u)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=u)
 or exists(select from public.rotapark_shield_events where actor=u)
 or exists(select from rotapark_shield_private.management_writes where actor=u or reconciled_by::text=u::text)
 or exists(select from storage.objects where owner_id=u::text)
 then raise insufficient_privilege;end if;
 if exists(select from auth.mfa_factors where user_id=u and status='verified') and (auth.jwt()->>'aal') is distinct from 'aal2' then raise insufficient_privilege;end if;
 insert into public.rotapark_account_deletion_requests(user_id,verified_session) values(u,(auth.jwt()->>'session_id')::uuid) on conflict(user_id) do update set kv_verified=false,verified_at=clock_timestamp(),verified_session=(auth.jwt()->>'session_id')::uuid;
 select request_id into strict ticket from public.rotapark_account_deletion_requests where user_id=u;
 insert into rp_retention_preview.rp8_intent(ticket,subject,authorized_at)
 select ticket,u,clock_timestamp() from auth.users where id=u and raw_app_meta_data->>'rp_schedule_fixture'='rp8-v1'
 on conflict do nothing;
 return ticket;
end $function$;

CREATE OR REPLACE FUNCTION public.rotapark_deletion_status()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE payload jsonb;
BEGIN
 PERFORM rp_retention_preview.rp8_gateway_proof();
 SELECT jsonb_build_object('ticket',r.request_id,'received',r.requested_at,'due',coalesce(i.authorized_at,r.requested_at)+interval '7 days',
 'status',CASE WHEN r.kv_verified THEN 'verified' ELSE 'pending' END) INTO payload
 FROM public.rotapark_account_deletion_requests r LEFT JOIN rp_retention_preview.rp8_intent i ON i.ticket=r.request_id
 WHERE r.user_id=auth.uid() AND EXISTS(SELECT FROM auth.sessions s WHERE s.user_id=r.user_id AND s.id=(auth.jwt()->>'session_id')::uuid AND (s.not_after IS NULL OR s.not_after>now()));
 RETURN payload;
END $$;
CREATE OR REPLACE FUNCTION public.rotapark_finish_account_deletion(subject uuid, ticket uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform 1 from auth.users where id=subject and email=('qa-delete-'||subject::text||'@example.invalid') and raw_app_meta_data->>'rp_fixture'='delete-preview-v1' and raw_app_meta_data->>'rp_schedule_fixture' is distinct from 'rp8-v1' for update;
 if not found or not exists(select 1 from public.rotapark_account_deletion_requests where user_id=subject and request_id=ticket and kv_verified and verified_at>now()-interval '10 minutes' and exists(select from auth.sessions where id=verified_session and user_id=subject and (not_after is null or not_after>now())))
 or exists(select 1 from public.rotapark_staff_roles where user_id=subject or assigned_by=subject)
 or exists(select 1 from public.rotapark_member_bans where user_id=subject or blocked_by=subject)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=subject or updated_by=subject)
 or exists(select 1 from public.rotapark_role_audit where actor_id=subject or target_id=subject)
 or exists(select from public.rotapark_member_unblock_audit where user_id=subject or unblocked_by=subject)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=subject or target_user_id=subject)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=subject)
 or exists(select from public.rotapark_shield_events where actor=subject)
 or exists(select from rotapark_shield_private.management_writes where actor=subject or reconciled_by::text=subject::text)
 or exists(select from storage.objects where owner_id=subject::text)
 then raise insufficient_privilege; end if;
 insert into rp_retention_preview.records(receipt,kind,event_at) values(ticket,'proof',now());
 insert into rp_retention_preview.restore_guard values(sha256(convert_to(subject::text,'UTF8')),now()+interval '30 days');
 delete from auth.users where id=subject;
 return found;
end $function$;

REVOKE ALL ON FUNCTION public.rotapark_request_account_deletion(),public.rotapark_deletion_status() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.rotapark_request_account_deletion(),public.rotapark_deletion_status() TO authenticated;
REVOKE ALL ON FUNCTION public.rotapark_finish_account_deletion(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.rotapark_finish_account_deletion(uuid,uuid) TO service_role;

CREATE FUNCTION public.rp8_preview_lease(p_new boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j rp_retention_preview.rp8_intent%ROWTYPE;
BEGIN
 PERFORM rp_retention_preview.rp8_gateway_proof();
 SELECT i.* INTO j FROM rp_retention_preview.rp8_intent i
 WHERE i.state IN ('auth_done','processing','pending')
 AND (i.state<>'pending' OR coalesce(p_new,false))
 AND (i.lease_until IS NULL OR i.lease_until<=clock_timestamp())
 AND (i.state='auth_done' OR EXISTS(SELECT FROM auth.users u
 WHERE u.id=i.subject AND u.email='qa-delete-'||i.subject::text||'@example.invalid'
 AND u.raw_app_meta_data->>'rp_fixture'='delete-preview-v1' AND u.raw_app_meta_data->>'rp_schedule_fixture'='rp8-v1'))
 ORDER BY CASE i.state WHEN 'auth_done' THEN 0 WHEN 'processing' THEN 1 ELSE 2 END,i.authorized_at,i.ticket
 LIMIT 1 FOR UPDATE OF i SKIP LOCKED;
 IF NOT FOUND THEN RETURN NULL; END IF;
 UPDATE rp_retention_preview.rp8_intent i SET state=CASE WHEN j.state='pending' THEN 'processing' ELSE j.state END,
 lease=gen_random_uuid(),lease_until=clock_timestamp()+interval '3 minutes'
 WHERE i.ticket=j.ticket RETURNING i.* INTO j;
 RETURN jsonb_build_object('ticket',j.ticket,'subject',j.subject,'state',j.state,'lease',j.lease,'due',j.authorized_at+interval '7 days');
END $$;

CREATE FUNCTION public.rp8_preview_finish(p_ticket uuid,p_lease uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j rp_retention_preview.rp8_intent%ROWTYPE; subject uuid; event_time timestamptz;
BEGIN
 PERFORM rp_retention_preview.rp8_gateway_proof();
 SELECT i.* INTO j FROM rp_retention_preview.rp8_intent i WHERE i.ticket=p_ticket FOR UPDATE;
 IF NOT FOUND OR j.lease IS DISTINCT FROM p_lease OR p_lease IS NULL OR j.lease_until IS NULL OR j.lease_until<=clock_timestamp() THEN RAISE insufficient_privilege; END IF;
 IF j.state='auth_done' THEN RETURN true; END IF;
 IF j.state<>'processing' THEN RAISE insufficient_privilege; END IF;
 subject:=j.subject;
 PERFORM 1 FROM auth.users WHERE id=subject AND email='qa-delete-'||subject::text||'@example.invalid'
 AND raw_app_meta_data->>'rp_fixture'='delete-preview-v1' AND raw_app_meta_data->>'rp_schedule_fixture'='rp8-v1' FOR UPDATE;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.rotapark_account_deletion_requests r WHERE r.request_id=j.ticket AND r.user_id=subject)
 OR EXISTS(SELECT 1 FROM auth.mfa_factors WHERE user_id=subject AND status='verified')
 OR EXISTS(SELECT 1 FROM public.rotapark_staff_roles where user_id=subject or assigned_by=subject)
 or exists(select 1 from public.rotapark_member_bans where user_id=subject or blocked_by=subject)
 or exists(select 1 from public.rotapark_staff_user_permissions where user_id=subject or updated_by=subject)
 or exists(select 1 from public.rotapark_role_audit where actor_id=subject or target_id=subject)
 or exists(select from public.rotapark_member_unblock_audit where user_id=subject or unblocked_by=subject)
 or exists(select from public.rotapark_staff_permission_audit where actor_id=subject or target_user_id=subject)
 or exists(select from public.rotapark_staff_role_permissions where updated_by=subject)
 or exists(select from public.rotapark_shield_events where actor=subject)
 or exists(select from rotapark_shield_private.management_writes where actor=subject or reconciled_by::text=subject::text)
 or exists(select from storage.objects where owner_id=subject::text)
 THEN RAISE insufficient_privilege; END IF;
 event_time:=clock_timestamp();
 INSERT INTO rp_retention_preview.records(receipt,kind,event_at) VALUES(j.ticket,'proof',event_time);
 INSERT INTO rp_retention_preview.restore_guard(digest,until_at) VALUES(sha256(convert_to(subject::text,'UTF8')),event_time+interval '30 days');
 DELETE FROM auth.users WHERE id=subject;
 IF NOT FOUND OR EXISTS(SELECT 1 FROM auth.sessions WHERE user_id=subject) OR EXISTS(SELECT 1 FROM auth.identities WHERE user_id=subject)
 OR EXISTS(SELECT 1 FROM public.rotapark_account_deletion_requests WHERE user_id=subject) THEN RAISE EXCEPTION 'incomplete erasure'; END IF;
 UPDATE rp_retention_preview.rp8_intent i SET state='auth_done' WHERE i.ticket=j.ticket;
 RETURN true;
END $$;

CREATE FUNCTION public.rp8_preview_ack(p_ticket uuid,p_lease uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM rp_retention_preview.rp8_gateway_proof();
 UPDATE rp_retention_preview.rp8_intent i SET state='done',subject=NULL,lease=NULL,lease_until=NULL,finished_at=clock_timestamp()
 WHERE i.ticket=p_ticket AND i.lease=p_lease AND i.state='auth_done' AND i.lease_until>clock_timestamp()
 AND EXISTS(SELECT FROM rp_retention_preview.records r WHERE r.receipt=i.ticket AND r.kind='proof')
 AND NOT EXISTS(SELECT FROM auth.users u WHERE u.id=i.subject);
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.rp8_preview_lease(boolean),public.rp8_preview_finish(uuid,uuid),public.rp8_preview_ack(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.rp8_preview_lease(boolean),public.rp8_preview_finish(uuid,uuid),public.rp8_preview_ack(uuid,uuid) TO anon;
NOTIFY pgrst,'reload schema';
COMMIT;
