-- The mailbox ledger credits free jade once. Other rewards remain in the character save.
create or replace function public.wy_week_packs(p_day integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  me uuid := auth.uid();
  c jsonb;
  w wy_ops.first_week;
  today int;
  start_day date;
  current_day date;
  targets int[] := array[1,10,3,1,5,1,10];
  packs constant jsonb := '[
    {"免費玉石":300,"精力":100,"良品鍛造台":1},
    {"免費玉石":400,"武學殘卷":150,"淬鐵":3},
    {"免費玉石":500,"精力":150,"機關核心":2},
    {"免費玉石":600,"武學殘卷":250,"天工圖譜":1},
    {"免費玉石":700,"淬鐵":5,"珍品鍛造台":1},
    {"免費玉石":900,"機關核心":3,"天工圖譜":2,"精力":250},
    {"免費玉石":1200,"武學殘卷":600,"淬鐵":8,"絕品鍛造台":1}
  ]';
  names text[] := array['初到千燈','試拳腳','走街串巷','開箱尋寶','闖過五關','破境','十關揚名'];
  counts numeric[];
  lid uuid;
  contents text;
begin
  select s.payload#>'{life,character}' into c from public.saves s where s.user_id=me;
  if me is null or c->>'name' is null then return null; end if;
  -- Existing saves have no trustworthy creation timestamp. Enrol on first in-game visit.
  insert into wy_ops.first_week(uid) values(me) on conflict do nothing;
  select * into strict w from wy_ops.first_week where uid=me for update;
  start_day := ((w.started at time zone 'Asia/Hong_Kong')-interval '4 hours')::date;
  current_day := ((now() at time zone 'Asia/Hong_Kong')-interval '4 hours')::date;
  today := 1 + (current_day - start_day);
  if today between 1 and 7 then
    counts := array[1::numeric,(c#>>'{flags,spar_foes_total}')::numeric,
      (c#>>'{stats,monthsLived}')::numeric,(c#>>'{flags,harvest_claims}')::numeric,
      (c#>>'{flags,spar_stage}')::numeric-1,(c#>>'{cultivation,tier}')::numeric,
      (c#>>'{flags,spar_stage}')::numeric-1];
    for i in 1..7 loop
      w.best[i] := least(targets[i],greatest(w.best[i],counts[i]));
    end loop;
    if p_day between 1 and today and w.best[p_day]>=targets[p_day]
       and not (p_day=any(w.taken)) then
      -- One transaction for the day stamp, mailbox history and the pack entitlement.
      select string_agg(key||' ×'||value,'、' order by key) into contents
        from jsonb_each_text(packs->(p_day-1));
      lid := gen_random_uuid();
      insert into wy_ops.letter(id,recipient,title,body,jade,expires)
        values(lid,me,'初入江湖 · '||names[p_day],'第 '||p_day||' 日所得：'||contents||'。',(packs->(p_day-1)->>'免費玉石')::int,now()+interval '30 days');
      insert into wy_ops.receipt(uid,letter,claimed) values(me,lid,now());
      w.taken := array_append(w.taken,p_day);
    end if;
    update wy_ops.first_week set best=w.best,taken=w.taken
      where uid=me and (best<>w.best or taken<>w.taken);
  end if;
  return jsonb_build_object('uid',me,'day',today,'best',w.best,'taken',w.taken,
    'targets',targets,'packs',packs,'names',names,
    'next',((current_day+1)+time '04:00') at time zone 'Asia/Hong_Kong',
    'ends',((start_day+7)+time '04:00') at time zone 'Asia/Hong_Kong',
    'now',now(),'total',(select coalesce(sum(l.jade),0) from wy_ops.receipt r
      join wy_ops.letter l on l.id=r.letter where r.uid=me and r.claimed is not null));
end $$;
revoke all on function public.wy_week_packs(integer) from public,anon;
grant execute on function public.wy_week_packs(integer) to authenticated;
