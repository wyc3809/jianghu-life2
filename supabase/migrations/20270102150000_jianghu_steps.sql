-- 匿名步驟計數同錯誤回報（EA0.177.0，docs/architecture/adr-005-anonymous-steps.md）。
-- 只記隨機裝置碼、日期、步驟名、次數、版本；錯誤只記技術訊息。不連帳戶、不收內容。
begin;

create table public.jianghu_steps(
  day date not null,
  device uuid not null,
  step text not null,
  n int not null check (n > 0),
  version text not null,
  primary key(day, device, step)
);
create table public.jianghu_client_errors(
  day date not null,
  version text not null,
  key text not null,
  message text not null,
  source text not null,
  n int not null check (n > 0),
  primary key(day, version, key)
);
alter table public.jianghu_steps enable row level security;
alter table public.jianghu_client_errors enable row level security;
revoke all on public.jianghu_steps, public.jianghu_client_errors from public, anon, authenticated;
grant select, delete on public.jianghu_steps, public.jianghu_client_errors to service_role;

create function public.jianghu_track(p_device uuid, p_version text, p_steps jsonb, p_errors jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Hong_Kong')::date;
  allowed constant text[] := array['open','ready','create','month','choice','trial_won','equip','practice','breakthrough',
    'stage10','stage20','stage40','online','guide_done','guide_skip','death'];
  k text; v jsonb; c int;
begin
  if p_device is null or p_version is null or p_version !~ '^EA[0-9.]{3,12}$'
    or pg_column_size(p_steps) > 4000 or pg_column_size(p_errors) > 8000 then return; end if;
  -- 全服每日上限：防止有人灌數
  if jsonb_typeof(p_steps) = 'object' and (select count(*) from public.jianghu_steps where day = today) < 200000 then
    for k, v in select key, value from jsonb_each(p_steps) loop
      continue when k <> all(allowed) or jsonb_typeof(v) <> 'number';
      c := least(greatest(trunc((v#>>'{}')::numeric), 0), 500)::int;
      continue when c < 1;
      insert into public.jianghu_steps as s values(today, p_device, k, c, p_version)
        on conflict(day, device, step) do update set n = least(s.n + excluded.n, 5000), version = excluded.version;
    end loop;
  end if;
  if jsonb_typeof(p_errors) = 'array' then
    for v in select value from jsonb_array_elements(p_errors) limit 5 loop
      continue when jsonb_typeof(v) <> 'object' or coalesce(v->>'key','') !~ '^[0-9a-f]{8}$' or coalesce(v->>'message','') = '';
      continue when (select count(*) from public.jianghu_client_errors where day = today) >= 500
        and not exists(select 1 from public.jianghu_client_errors where day = today and version = p_version and key = v->>'key');
      insert into public.jianghu_client_errors as e
        values(today, p_version, v->>'key', left(v->>'message', 200), left(coalesce(v->>'source',''), 120), 1)
        on conflict(day, version, key) do update set n = least(e.n + 1, 100000);
    end loop;
  end if;
  -- 只留 90 日
  if random() < 0.01 then
    delete from public.jianghu_steps where day < today - 90;
    delete from public.jianghu_client_errors where day < today - 90;
  end if;
end $$;
revoke all on function public.jianghu_track(uuid, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.jianghu_track(uuid, text, jsonb, jsonb) to anon, authenticated;

commit;
