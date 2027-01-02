-- 好友每日送禮（EA0.178.0，design/gdd/friend-gifts.md）：礦洞精力，每位好友每日送一份，每人每日收五份。
begin;
create table public.jianghu_friend_gifts (
 sender uuid not null references auth.users(id) on delete cascade,
 target uuid not null references auth.users(id) on delete cascade,
 day date not null, claimed_day date,
 primary key(sender,target,day), check(sender<>target)
);
create index jianghu_friend_gifts_target on public.jianghu_friend_gifts(target,day);
alter table public.jianghu_friend_gifts enable row level security;
revoke all on public.jianghu_friend_gifts from public,anon,authenticated;
grant all on public.jianghu_friend_gifts to service_role;

create function public.jianghu_gifts_action(p_user uuid,p_action text,p_data jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare today date:=((clock_timestamp() at time zone 'Asia/Hong_Kong')-interval '4 hours')::date; -- 同遊戲換日一致
 other uuid; left_today int; daily_cap constant int:=5;
begin
 if p_action='giftSend' then
  other=(p_data->>'target')::uuid;
  if not exists(select 1 from public.jianghu_friends where accepted_at is not null and ((requester=p_user and target=other) or (requester=other and target=p_user)))
   then raise exception '只可送禮給好友。' using errcode='P0001';end if;
  insert into public.jianghu_friend_gifts(sender,target,day) values(p_user,other,today) on conflict do nothing;
  if found then
   delete from public.jianghu_friend_gifts where target=other and day<today-7;
   perform public.notify_jianghu_live(array[other]);
  end if;
 elsif p_action='giftClaim' then
  -- 同一人上鎖，兩部機同時收都唔會超出每日份數
  perform pg_advisory_xact_lock(hashtextextended(p_user::text,78));
  select daily_cap-count(*) into left_today from public.jianghu_friend_gifts where target=p_user and claimed_day=today;
  update public.jianghu_friend_gifts g set claimed_day=today
   from (select sender,day from public.jianghu_friend_gifts where target=p_user and claimed_day is null and day>=today-1 order by day,sender limit greatest(left_today,0)) x
   where g.target=p_user and g.sender=x.sender and g.day=x.day;
 elsif p_action<>'gifts' then raise exception '不支援此送禮指令。';
 end if;
 return jsonb_build_object('day',today,
  'sent',coalesce((select jsonb_agg(target) from public.jianghu_friend_gifts where sender=p_user and day=today),'[]'::jsonb),
  'waiting',coalesce((select jsonb_agg(distinct sender) from public.jianghu_friend_gifts where target=p_user and claimed_day is null and day>=today-1),'[]'::jsonb),
  'claimed',(select count(*) from public.jianghu_friend_gifts where target=p_user and claimed_day=today),'cap',daily_cap);
end $$;
revoke all on function public.jianghu_gifts_action(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.jianghu_gifts_action(uuid,text,jsonb) to service_role;
commit;
