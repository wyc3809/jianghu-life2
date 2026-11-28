-- 世界首領（全服共鬥）：血池同操作收據；只容許已驗身份 Edge 經 service_role 交易。
create table public.jianghu_world_boss(id integer primary key check(id=1),revision bigint not null default 0,payload jsonb not null);
insert into public.jianghu_world_boss values(1,0,'{"week":0,"pool":0,"defeated":false,"contributors":{}}'::jsonb);
create table public.jianghu_world_boss_receipts(user_id uuid not null,request_id text not null,input text not null,result jsonb not null,created_at timestamptz not null default now(),primary key(user_id,request_id));
create index jianghu_world_boss_receipts_recent on public.jianghu_world_boss_receipts(user_id,created_at desc);
alter table public.jianghu_world_boss enable row level security;
alter table public.jianghu_world_boss_receipts enable row level security;
revoke all on public.jianghu_world_boss,public.jianghu_world_boss_receipts from public,anon,authenticated;
grant select,insert,update,delete on public.jianghu_world_boss,public.jianghu_world_boss_receipts to service_role;
create function public.commit_jianghu_world_boss(p_expected bigint,p_payload jsonb,p_receipt jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.jianghu_world_boss set revision=p_expected+1,payload=p_payload where id=1 and revision=p_expected;
 if not found then return false;end if;
 if p_receipt is not null and p_receipt<>'null'::jsonb then
  insert into public.jianghu_world_boss_receipts(user_id,request_id,input,result)values((p_receipt->>'user_id')::uuid,p_receipt->>'request_id',p_receipt->>'input',p_receipt->'result');
 end if;
 return true;
end$$;
revoke all on function public.commit_jianghu_world_boss(bigint,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.commit_jianghu_world_boss(bigint,jsonb,jsonb) to service_role;
comment on table public.jianghu_world_boss is '世界首領全服血池：每週換首領；伺服器讀存檔計傷害，前端不能提交傷害或獎勵';
