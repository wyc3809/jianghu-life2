-- 玩家自助刪除帳戶（取代從未套用嘅 20261219000000 版本）。
-- 只准登入者本人；連共用世界、幫會、會武、首領及收據入面嘅個人資料一齊清，成件事一個交易完成。
begin;

-- 將指定帳戶嘅顯示名遮蓋；只用於華山籤表、山賊名單等要保留賽果嘅地方。
create or replace function public.jianghu_mask_player(j jsonb, uid text) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare k text; v jsonb; out jsonb;
begin
  if jsonb_typeof(j) = 'object' then
    out := '{}'::jsonb;
    for k, v in select key, value from jsonb_each(j) loop
      if k = uid and jsonb_typeof(v) = 'string' then v := to_jsonb('已離江湖'::text);
      elsif k = uid and jsonb_typeof(v) = 'object' and v ? 'name' then v := jsonb_set(v, '{name}', to_jsonb('已離江湖'::text));
      end if;
      out := out || jsonb_build_object(k, case when jsonb_typeof(v) in ('object','array') then public.jianghu_mask_player(v, uid) else v end);
    end loop;
    if j->>'id' = uid and j ? 'name' then out := jsonb_set(out, '{name}', to_jsonb('已離江湖'::text)); end if;
    return out;
  elsif jsonb_typeof(j) = 'array' then
    return coalesce((select jsonb_agg(public.jianghu_mask_player(value, uid) order by n) from jsonb_array_elements(j) with ordinality a(value, n)), '[]'::jsonb);
  end if;
  return j;
end $$;
revoke all on function public.jianghu_mask_player(jsonb, text) from public, anon, authenticated;

create or replace function public.delete_own_jianghu_account(expected_user uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  uid text := caller::text;
  p jsonb; w jsonb; pl jsonb; k text; v jsonb;
  gid text; heir text; who text; gone text[];
begin
  if caller is null or expected_user is distinct from caller then
    raise exception 'Account mismatch' using errcode = '42501';
  end if;

  -- 共用江湖：未完交手取消並放返對手，之後移除本人
  select payload into p from public.jianghu_world where id = 1 for update;
  if p is not null and strpos(p::text, uid) > 0 then
    w := p->'world';
    pl := (w->'players') - uid;
    select coalesce(array_agg(b->>'id'), '{}') into gone from jsonb_array_elements(w->'battles') b where uid in (b->>'attacker', b->>'defender');
    for k, v in select key, value from jsonb_each(pl) loop
      if v->>'busy' = any(gone) then v := jsonb_set(v, '{busy}', 'null'::jsonb); end if;
      if strpos(coalesce(v->'enemies', '[]'::jsonb)::text, uid) > 0 then
        v := jsonb_set(v, '{enemies}', coalesce((select jsonb_agg(e) from jsonb_array_elements(v->'enemies') e where e->>'id' <> uid), '[]'::jsonb));
      end if;
      -- 名次補位，免得榜首懸空冇人可以挑戰
      if (v->>'rank')::int > (w->'players'->uid->>'rank')::int then v := jsonb_set(v, '{rank}', to_jsonb((v->>'rank')::int - 1)); end if;
      pl := jsonb_set(pl, array[k], v);
    end loop;
    w := jsonb_set(w, '{players}', pl);
    w := jsonb_set(w, '{battles}', coalesce((select jsonb_agg(b) from jsonb_array_elements(w->'battles') b where uid not in (b->>'attacker', b->>'defender')), '[]'::jsonb));
    if w ? 'news' then w := jsonb_set(w, '{news}', coalesce((select jsonb_agg(n) from jsonb_array_elements(w->'news') n where not coalesce(n->'who' ? uid, false)), '[]'::jsonb)); end if;
    if w ? 'bandits' then w := jsonb_set(w, '{bandits}', public.jianghu_mask_player(w->'bandits', uid)); end if;
    if w ? 'huashan' then
      w := jsonb_set(w, '{huashan}', public.jianghu_mask_player(w->'huashan', uid));
      if w->'huashan' ? 'entrants' then w := jsonb_set(w, '{huashan,entrants}', (w->'huashan'->'entrants') - uid); end if;
    end if;
    p := jsonb_set(p, '{world}', w);
    p := jsonb_set(p, '{presence}', coalesce((select jsonb_object_agg(key, value) from jsonb_each(p->'presence') where value->>'user' <> uid), '{}'::jsonb));
    update public.jianghu_world set payload = p, revision = revision + 1 where id = 1;
  end if;
  delete from public.jianghu_world_battles where caller in (attacker, defender);

  -- 幫會：幫主離開就傳位（長老先，再按入幫先後）；冇人接手就解散
  select payload into p from public.jianghu_guild_world where id = 1 for update;
  if p is not null and strpos(p::text, uid) > 0 then
    gid := p->'members'->uid->>'guildId';
    who := p->'members'->uid->>'name';
    p := jsonb_set(p, '{members}', (p->'members') - uid);
    p := jsonb_set(p, '{applications}', (p->'applications') - uid);
    p := jsonb_set(p, '{activity}', (p->'activity') - uid);
    for k, v in select key, value from jsonb_each(p->'cities') loop
      if v->>'defenderId' = uid then
        p := jsonb_set(p, array['cities', k], v || '{"defenderId":null,"defender":null}'::jsonb);
      end if;
    end loop;
    if gid is not null and p->'guilds' ? gid then
      select key into heir from jsonb_each(p->'members') where value->>'guildId' = gid
        order by (value->>'role' = 'elder') desc, (value->>'joinedAt')::numeric limit 1;
      if heir is null then
        for k, v in select key, value from jsonb_each(p->'cities') loop
          if v->>'guildId' = gid then
            p := jsonb_set(p, array['cities', k], v || '{"guildId":null,"defenderId":null,"defender":null,"heldSince":0,"protectedUntil":0}'::jsonb);
          end if;
        end loop;
        p := jsonb_set(p, '{guilds}', (p->'guilds') - gid);
        p := jsonb_set(p, '{applications}', coalesce((select jsonb_object_agg(key, value) from jsonb_each(p->'applications') where value->>'guildId' <> gid), '{}'::jsonb));
      else
        if p->'guilds'->gid->>'leader' = uid then
          p := jsonb_set(p, array['guilds', gid, 'leader'], to_jsonb(heir));
          p := jsonb_set(p, array['members', heir, 'role'], '"leader"'::jsonb);
        end if;
        if p->'guilds'->gid->'co' ? 'by' then
          p := jsonb_set(p, array['guilds', gid, 'co', 'by'], (p->'guilds'->gid->'co'->'by') - uid);
        end if;
        if length(coalesce(who, '')) > 0 then
          p := jsonb_set(p, array['guilds', gid, 'log'], coalesce((select jsonb_agg(jsonb_set(l, '{text}', to_jsonb(replace(l->>'text', who, '已離江湖'))) order by n)
            from jsonb_array_elements(p->'guilds'->gid->'log') with ordinality a(l, n)), '[]'::jsonb));
        end if;
      end if;
    end if;
    update public.jianghu_guild_world set payload = p, revision = revision + 1 where id = 1;
  end if;
  delete from public.jianghu_guild_reports where strpos(payload::text, uid) > 0;

  -- 門派會武：名冊、排位移除；本屆代表名單只剩編號，換屆自動重選
  select payload into p from public.jianghu_sect_world where id = 1 for update;
  if p is not null and strpos(p::text, uid) > 0 then
    p := jsonb_set(p, '{members}', (p->'members') - uid);
    for k, v in select key, value from jsonb_each(p->'ranks') loop
      p := jsonb_set(p, array['ranks', k], v - uid);
    end loop;
    update public.jianghu_sect_world set payload = p, revision = revision + 1 where id = 1;
  end if;
  delete from public.jianghu_sect_reports where strpos(payload::text, uid) > 0;

  -- 世界首領：出手名單同上週定案
  select payload into p from public.jianghu_world_boss where id = 1 for update;
  if p is not null and strpos(p::text, uid) > 0 then
    p := jsonb_set(p, '{contributors}', (p->'contributors') - uid);
    if p->'last' ? 'tiers' then p := jsonb_set(p, '{last,tiers}', (p->'last'->'tiers') - uid); end if;
    update public.jianghu_world_boss set payload = p, revision = revision + 1 where id = 1;
  end if;

  delete from public.jianghu_world_receipts where user_id = caller;
  delete from public.jianghu_guild_receipts where user_id = caller;
  delete from public.jianghu_sect_receipts where user_id = caller;
  delete from public.jianghu_world_boss_receipts where user_id = caller;
  update public.jianghu_chat_messages set sihai_guests = array_remove(sihai_guests, caller) where caller = any(sihai_guests);

  -- 存檔、榜單、聊天、郵件、七日之約等由外鍵一併刪除
  delete from auth.users where id = caller;
  return found;
end $$;
revoke all on function public.delete_own_jianghu_account(uuid) from public, anon;
grant execute on function public.delete_own_jianghu_account(uuid) to authenticated;
commit;
