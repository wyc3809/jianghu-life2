-- 只准登入者本人刪帳。畫面見到嘅身份如有變，必須重新確認。
begin;
create or replace function public.delete_own_jianghu_account(expected_user uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null or expected_user is distinct from caller then
    raise exception 'Account mismatch' using errcode = '42501';
  end if;
  -- saves、排行榜同其他綁定身份嘅資料沿用 on delete cascade。
  delete from auth.users where id = caller;
  return found;
end;
$$;
revoke all on function public.delete_own_jianghu_account(uuid) from public, anon;
grant execute on function public.delete_own_jianghu_account(uuid) to authenticated;
commit;
