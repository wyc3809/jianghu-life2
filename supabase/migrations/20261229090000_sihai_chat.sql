-- 公用酒樓唔改玩家所在地。只容許已入同遊的帳戶參與；杯數由資料庫鎖行結算。
alter table public.jianghu_chat_messages add column if not exists sihai_guests uuid[];
create or replace function public.jianghu_live_social(p_user uuid,p_action text,p_data jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare w jsonb; profile jsonb; target uuid; msg public.jianghu_chat_messages; old_msg public.jianghu_chat_messages; result jsonb; cursor_value bigint; ids uuid[];
 p_room text; my_room text; my_sect text;
begin
 -- 同一發言者序列化，避免併發繞過發言限頻。
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,76));
 -- 補讀走MVCC快照，不與全服交鋒爭行鎖；變更仍鎖住參與資格。
 if p_action='messages' then
  select payload->'world'->'players' into w from public.jianghu_world where id=1;
 else
  select payload->'world'->'players' into w from public.jianghu_world where id=1 for share;
 end if;
 profile=w->p_user::text;
 if profile is null or coalesce(profile->'live'->>'joined','false')<>'true' then raise exception '請先加入同遊江湖。' using errcode='P0001'; end if;
 my_room=coalesce(nullif(profile->'live'->>'room',''),'qiandeng');
 my_sect=nullif(profile->'character'->>'sectId','');
 p_room=nullif(p_data->>'room','');
 -- 頻道權限：此地只限身處該地點；門派只限同門
 if p_room is not null then
  if p_room like 'sect:%' then
   if my_sect is null or substr(p_room,6)<>my_sect then raise exception '只有同門才可進入門派頻道。' using errcode='P0001'; end if;
  elsif p_room<>'sihai' and p_room<>my_room then
   raise exception '你已離開此地，請重新進入頻道。' using errcode='P0001';
  end if;
 end if;
 if p_action='send' then
  target=nullif(p_data->>'target','')::uuid;
  if target is not null and p_room is not null then raise exception '私訊不屬任何頻道。';end if;
  select * into old_msg from public.jianghu_chat_messages where id=(p_data->>'requestId')::uuid;
  if found then
   if old_msg.sender<>p_user or old_msg.recipient is distinct from target or old_msg.room is distinct from p_room or old_msg.body<>btrim(p_data->>'body') then raise exception '同一指令不可更改內容。';end if;
   return jsonb_build_object('ok',true,'id',old_msg.id);
  end if;
  if target=p_user or (target is not null and coalesce(w->target::text->'live'->>'joined','false')<>'true') then raise exception '對方尚未加入同遊。';end if;
  if target is not null and exists(select 1 from public.jianghu_chat_blocks where (user_id=p_user and blocked=target) or(user_id=target and blocked=p_user)) then raise exception '此刻無法傳送私訊。';end if;
  if exists(select 1 from public.jianghu_chat_messages where sender=p_user and created_at>clock_timestamp()-interval '2 seconds') then raise exception '請稍候再發言。' using errcode='P0429';end if;
  if p_room='sihai' then
   if btrim(p_data->>'body') ~ '^【四海樓】飲酒#[0-9]{1,18}$' then
    select * into msg from public.jianghu_chat_messages m
     where m.seq=split_part(btrim(p_data->>'body'),'#',2)::bigint and m.room='sihai'
      and m.sihai_guests is not null and m.recipient is null for update;
    if not found or msg.sender=p_user or exists(select 1 from public.jianghu_chat_blocks b
      where (b.user_id=p_user and b.blocked=msg.sender) or (b.user_id=msg.sender and b.blocked=p_user))
      then raise exception '此席未能赴約。' using errcode='P0001'; end if;
    if p_user=any(msg.sihai_guests) then return jsonb_build_object('ok',true,'id',msg.id); end if;
    if cardinality(msg.sihai_guests)>=10 or msg.created_at<=clock_timestamp()-interval '10 minutes'
     then raise exception '酒席已散。' using errcode='P0001'; end if;
    update public.jianghu_chat_messages set sihai_guests=array_append(sihai_guests,p_user) where id=msg.id;
    perform public.notify_jianghu_live(array[p_user,msg.sender]);
    return jsonb_build_object('ok',true,'id',msg.id);
   elsif btrim(p_data->>'body')='【四海樓】大宴群俠' and exists(
    select 1 from public.jianghu_chat_messages where sender=p_user and room='sihai'
    and sihai_guests is not null and created_at>clock_timestamp()-interval '10 minutes')
    then raise exception '每十分鐘只可請客一次。' using errcode='P0001';
   end if;
  end if;
  insert into public.jianghu_chat_messages(id,sender,recipient,room,name,body,created_at,sihai_guests) values((p_data->>'requestId')::uuid,p_user,target,p_room,profile->'character'->>'name',btrim(p_data->>'body'),clock_timestamp(),
    case when p_room='sihai' and btrim(p_data->>'body')='【四海樓】大宴群俠' then '{}'::uuid[] end) returning * into msg;
  -- 只通知睇得到呢條訊息嘅人
  ids=case
   when target is not null then array[p_user,target]
   when p_room like 'sect:%' then array(select key::uuid from jsonb_each(w) where value->'live'->>'joined'='true' and value->'character'->>'sectId'=substr(p_room,6))
   when p_room is not null and p_room<>'sihai' then array(select key::uuid from jsonb_each(w) where value->'live'->>'joined'='true' and coalesce(nullif(value->'live'->>'room',''),'qiandeng')=p_room)
   else array(select key::uuid from jsonb_each(w) where value->'live'->>'joined'='true') end;
  perform public.notify_jianghu_live(ids);
  return jsonb_build_object('ok',true,'id',msg.id);
 elsif p_action='block' then
  target=(p_data->>'target')::uuid;
  if target=p_user then raise exception '不能屏蔽自己。';end if;
  if (p_data->>'blocked')::boolean then insert into public.jianghu_chat_blocks values(p_user,target) on conflict do nothing;
  else delete from public.jianghu_chat_blocks where user_id=p_user and blocked=target;end if;
  perform public.notify_jianghu_live(array[p_user,target]);return jsonb_build_object('ok',true);
 elsif p_action='report' then
  select * into msg from public.jianghu_chat_messages where id=(p_data->>'messageId')::uuid and (recipient is null or sender=p_user or recipient=p_user);
  if not found then raise exception '找不到可舉報的訊息。';end if;
  insert into public.jianghu_chat_reports(id,reporter,message_id,reason,evidence) values((p_data->>'requestId')::uuid,p_user,msg.id,p_data->>'reason',to_jsonb(msg)) on conflict(reporter,message_id) do nothing;
  return jsonb_build_object('ok',true);
 elsif p_action='messages' then
  target=nullif(p_data->>'target','')::uuid;cursor_value=coalesce((p_data->>'after')::bigint,0);
  select jsonb_agg(to_jsonb(t) order by seq) into result from (
   select m.id,m.seq,m.sender,m.recipient,m.room,m.name,m.body,m.created_at,
    case when m.sihai_guests is not null then jsonb_build_object('left',10-cardinality(m.sihai_guests),
     'drank',p_user=any(m.sihai_guests)) end as feast from public.jianghu_chat_messages m
   where ((target is null and recipient is null and m.room is not distinct from p_room) or(target is not null and ((sender=p_user and recipient=target)or(sender=target and recipient=p_user))))
   and not exists(select 1 from public.jianghu_chat_blocks b where (b.user_id=p_user and b.blocked=m.sender)or(b.user_id=m.sender and b.blocked=p_user))
   and m.seq>cursor_value order by seq desc limit 100
  ) t;
  return jsonb_build_object('messages',coalesce(result,'[]'::jsonb),'blocked',coalesce((select jsonb_agg(blocked) from public.jianghu_chat_blocks where user_id=p_user),'[]'::jsonb));
 end if;
 raise exception '不支援此同遊指令。';
end $$;
revoke all on function public.jianghu_live_social(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.jianghu_live_social(uuid,text,jsonb) to service_role;
