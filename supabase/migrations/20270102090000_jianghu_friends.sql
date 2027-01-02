-- 好友：一對玩家只有一行；屏蔽即解除好友。只准已驗證身份的 Edge 經函式讀寫。
create table public.jianghu_friends (
 requester uuid not null references auth.users(id) on delete cascade,
 target uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 accepted_at timestamptz, declined_at timestamptz,
 primary key(requester,target), check(requester<>target)
);
create unique index jianghu_friends_pair on public.jianghu_friends(least(requester,target),greatest(requester,target));
create index jianghu_friends_target on public.jianghu_friends(target);
alter table public.jianghu_friends enable row level security;
revoke all on public.jianghu_friends from public,anon,authenticated;
grant all on public.jianghu_friends to service_role;

create function public.jianghu_friends_action(p_user uuid,p_action text,p_data jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare w jsonb; other uuid; f public.jianghu_friends; u uuid; friend_cap constant int:=50; ask_cap constant int:=20;
begin
 select payload->'world'->'players' into w from public.jianghu_world where id=1;
 if coalesce(w->p_user::text->'live'->>'joined','false')<>'true' then raise exception '請先加入同遊江湖。' using errcode='P0001';end if;
 if p_action='friends' then
  return coalesce((select jsonb_build_object(
    'friends',coalesce(jsonb_agg(x.who order by x.name) filter(where x.accepted_at is not null),'[]'::jsonb),
    'incoming',coalesce(jsonb_agg(x.who order by x.created_at) filter(where x.accepted_at is null and x.declined_at is null and x.target=p_user),'[]'::jsonb),
    'outgoing',coalesce(jsonb_agg(x.who order by x.created_at) filter(where x.accepted_at is null and x.declined_at is null and x.requester=p_user),'[]'::jsonb))
   from (select r.*,w->o.id::text->'character'->>'name' as name,jsonb_build_object('id',o.id,'name',w->o.id::text->'character'->>'name') as who
    from public.jianghu_friends r cross join lateral (select case when r.requester=p_user then r.target else r.requester end as id) o
    where (r.requester=p_user or r.target=p_user) and w ? o.id::text) x),'{}'::jsonb);
 end if;
 other=(p_data->>'target')::uuid;
 if other=p_user then raise exception '不能與自己結交。' using errcode='P0001';end if;
 -- 兩人按固定次序上鎖，互相同時申請亦只會得一行，人數亦不會超出。
 for u in select x from unnest(array[p_user,other]) as t(x) order by x loop
  perform pg_advisory_xact_lock(hashtextextended(u::text,77));
 end loop;
 select * into f from public.jianghu_friends where (requester=p_user and target=other) or (requester=other and target=p_user);
 if p_action='friendRemove' then
  -- 對方已婉拒的申請保留，免得撤回後即刻再問。
  delete from public.jianghu_friends where requester=f.requester and target=f.target and (declined_at is null or target=p_user);
 elsif p_action='friendAnswer' and not (p_data->>'accept')::boolean then
  update public.jianghu_friends set declined_at=clock_timestamp() where requester=other and target=p_user and accepted_at is null;
 elsif p_action in ('friendAsk','friendAnswer') then
  if f.accepted_at is not null then return jsonb_build_object('ok',true,'friend',true);end if;
  if coalesce(w->other::text->'live'->>'joined','false')<>'true' then raise exception '對方尚未加入同遊。' using errcode='P0001';end if;
  if exists(select 1 from public.jianghu_chat_blocks where (user_id=p_user and blocked=other) or (user_id=other and blocked=p_user))
   then raise exception '此刻無法與對方結交。' using errcode='P0001';end if;
  if f.requester=other then
   -- 對方早已申請：答應，或者自己反過來申請，都即成好友。
   foreach u in array array[p_user,other] loop
    if (select count(*) from public.jianghu_friends where accepted_at is not null and (requester=u or target=u))>=friend_cap
     then raise exception '%',case when u=p_user then '你的好友已滿。' else '對方的好友已滿。' end using errcode='P0001';end if;
   end loop;
   update public.jianghu_friends set accepted_at=clock_timestamp(),declined_at=null where requester=other and target=p_user;
   perform public.notify_jianghu_live(array[p_user,other]);
   return jsonb_build_object('ok',true,'friend',true);
  end if;
  if p_action='friendAnswer' then raise exception '對方已撤回申請。' using errcode='P0001';end if;
  if f.declined_at>clock_timestamp()-interval '1 day' then raise exception '對方未有答應，過一日再問。' using errcode='P0001';end if;
  if f.requester is null and (select count(*) from public.jianghu_friends where requester=p_user and accepted_at is null and declined_at is null)>=ask_cap
   then raise exception '等候答覆的申請太多。' using errcode='P0001';end if;
  insert into public.jianghu_friends(requester,target) values(p_user,other)
   on conflict(requester,target) do update set declined_at=null,created_at=clock_timestamp();
 else raise exception '不支援此好友指令。';
 end if;
 perform public.notify_jianghu_live(array[p_user,other]);
 return jsonb_build_object('ok',true,'friend',false);
end $$;
revoke all on function public.jianghu_friends_action(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.jianghu_friends_action(uuid,text,jsonb) to service_role;

create function public.unfriend_on_block() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 delete from public.jianghu_friends where (requester=new.user_id and target=new.blocked) or (requester=new.blocked and target=new.user_id);
 return new;
end $$;
revoke all on function public.unfriend_on_block() from public,anon,authenticated;
grant execute on function public.unfriend_on_block() to service_role;
create trigger unfriend_after_block after insert on public.jianghu_chat_blocks for each row execute function public.unfriend_on_block();
