begin;
do $$
declare u uuid:=gen_random_uuid();s uuid:=gen_random_uuid();t uuid; meta jsonb:='{"rp_fixture":"delete-preview-v1"}';em text:='qa-delete-'||u||'@example.invalid';
begin
 insert into auth.users(id,email,raw_app_meta_data) values(u,em,meta);
 insert into auth.sessions(id,user_id,created_at) values(s,u,now()-interval '11 minutes'),(gen_random_uuid(),u,now());
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',s)::text,true);
 begin perform public.rotapark_request_account_deletion();raise exception 'stale accepted';exception when insufficient_privilege then null;end;
 update auth.sessions set created_at=now() where id=s;
 t:=public.rotapark_request_account_deletion();
 begin perform public.rotapark_finish_account_deletion(u,t);raise exception 'partial allowed';exception when insufficient_privilege then null;end;
 if public.rotapark_confirm_kv_erasure(u,gen_random_uuid()) then raise exception 'bad receipt';end if;
 if public.rotapark_request_account_deletion()<>t then raise exception 'retry';end if;
 if not public.rotapark_confirm_kv_erasure(u,t) then raise exception 'kv';end if;
 if not public.rotapark_finish_account_deletion(u,t) then raise exception 'finish';end if;
 if exists(select from auth.sessions where user_id=u) or not exists(select from rp_retention_preview.records where receipt=t and kind='proof') then raise exception 'integrity';end if;
 begin insert into auth.users(id,email,raw_app_meta_data) values(u,em,meta);raise exception 'restore allowed';exception when check_violation then if sqlerrm<>'restore blocked' then raise;end if;end;
end $$;
select 'verified' result;rollback;