begin;
do $$
declare u uuid:=gen_random_uuid();s uuid:=gen_random_uuid();v uuid:=gen_random_uuid();z uuid:=gen_random_uuid();t uuid;
begin
 insert into auth.users(id,email,raw_app_meta_data) select id,'qa-delete-'||id||'@example.invalid','{"rp_fixture":"delete-preview-v1"}'::jsonb from unnest(array[u,v]) id;
 insert into auth.sessions(id,user_id,created_at) values(s,u,now()),(z,v,now());
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',s)::text,true);
 set local role authenticated;
 t:=public.rotapark_request_account_deletion();
 for i in 2..5 loop if public.rotapark_request_account_deletion()<>t then raise exception 'duplicate';end if;end loop;
 begin perform public.rotapark_request_account_deletion();raise exception 'limit failed';exception when sqlstate 'P0001' then if sqlerrm<>'request limit' then raise;end if;end;
 if (public.rotapark_deletion_status()->>'ticket')::uuid is distinct from t then raise exception 'missing';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'session_id',z)::text,true);
 if public.rotapark_deletion_status() is not null then raise exception 'leak';end if;
 reset role;
end $$;
select has_function_privilege('anon','public.rotapark_deletion_status()','execute') anonymous;rollback;