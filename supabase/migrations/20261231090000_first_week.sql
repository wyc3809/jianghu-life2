-- One start per account. Only a real character starts the clock, never the title screen.
create table wy_ops.first_week (
  uid uuid primary key references auth.users(id) on delete cascade,
  started timestamptz not null default now(),
  best integer[] not null default array[0,0,0,0,0,0,0],
  taken integer[] not null default '{}'
);
alter table wy_ops.first_week enable row level security;
revoke all on wy_ops.first_week from public, anon, authenticated;

create function wy_ops.begin_week() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.payload#>>'{life,character,name}' is not null
     and (tg_op='INSERT' or old.payload#>>'{life,character,name}' is null) then
    insert into wy_ops.first_week(uid) values(new.user_id) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function wy_ops.begin_week() from public,anon,authenticated;
create trigger wy_begin_week after insert or update of payload on public.saves
  for each row execute function wy_ops.begin_week();

create function public.wy_first_week(p_day integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  me uuid := auth.uid();
  c jsonb;
  w wy_ops.first_week;
  today int;
  start_day date;
  current_day date;
  targets int[] := array[1,10,3,1,5,1,10];
  gifts int[] := array[60,60,60,90,90,120,180];
  names text[] := array['初到千燈','試拳腳','走街串巷','開箱點銀','闖過五關','破境','十關揚名'];
  counts numeric[];
  lid uuid;
  awarded int := 0;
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
      -- One transaction for the day stamp, mailbox history and the cumulative free-jade receipt.
      awarded := gifts[p_day];
      lid := gen_random_uuid();
      insert into wy_ops.letter(id,recipient,title,body,jade,expires)
        values(lid,me,'初入江湖 · '||names[p_day],'第 '||p_day||' 日的玉石已收入囊中。',awarded,now()+interval '30 days');
      insert into wy_ops.receipt(uid,letter,claimed) values(me,lid,now());
      w.taken := array_append(w.taken,p_day);
    end if;
    update wy_ops.first_week set best=w.best,taken=w.taken
      where uid=me and (best<>w.best or taken<>w.taken);
  end if;
  return jsonb_build_object('uid',me,'day',today,'best',w.best,'taken',w.taken,
    'targets',targets,'gifts',gifts,'names',names,'awarded',awarded,
    'next',((current_day+1)+time '04:00') at time zone 'Asia/Hong_Kong',
    'ends',((start_day+7)+time '04:00') at time zone 'Asia/Hong_Kong',
    'now',now(),'total',(select coalesce(sum(l.jade),0) from wy_ops.receipt r join wy_ops.letter l on l.id=r.letter where r.uid=me and r.claimed is not null));
end $$;
revoke all on function public.wy_first_week(integer) from public,anon;
grant execute on function public.wy_first_week(integer) to authenticated;
