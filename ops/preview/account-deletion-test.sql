begin;
do $$
declare u uuid:=gen_random_uuid(); s uuid:=gen_random_uuid(); other uuid:=gen_random_uuid(); t uuid;
begin
 insert into auth.users(id,email,raw_app_meta_data) select id,'qa-delete-'||id||'@example.invalid','{"rp_fixture":"delete-preview-v1"}'::jsonb from unnest(array[u,other]) id;
 insert into auth.sessions(id,user_id,created_at) values(s,u,now());
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',s)::text,true);
 t:=public.rotapark_request_account_deletion();
 if t is distinct from public.rotapark_request_account_deletion() then raise exception 'duplicate';end if;
 begin perform public.rotapark_finish_account_deletion(other,t);raise exception 'cross';exception when insufficient_privilege then null;end;
 if not public.rotapark_finish_account_deletion(u,t) then raise exception 'failed';end if;
 if exists(select from auth.users where id=u) or exists(select from auth.sessions where id=s) or exists(select from public.rotapark_account_deletion_requests where user_id=u) or not exists(select from auth.users where id=other) then raise exception 'integrity';end if;
end $$;
select has_function_privilege('authenticated','public.rotapark_finish_account_deletion(uuid,uuid)','execute') client_finish,has_function_privilege('anon','public.rotapark_request_account_deletion()','execute') anonymous_request;
rollback;