-- Operations data stays outside the Data API. Only database owners enrol GMs.
create schema if not exists wy_ops;
revoke all on schema wy_ops from public, anon, authenticated;
create table wy_ops.gm (
  uid uuid primary key references auth.users(id) on delete cascade
);
create table wy_ops.letter (
  id uuid primary key,
  sender uuid references auth.users(id) on delete set null,
  recipient uuid references auth.users(id) on delete cascade,
  title text not null check(length(trim(title)) between 1 and 40),
  body text not null check(length(trim(body)) between 1 and 800),
  jade int not null check(jade between 0 and 100000),
  sent timestamptz not null default now(),
  expires timestamptz not null,
  withdrawn timestamptz,
  withdrawn_by uuid references auth.users(id) on delete set null
);
create index letter_by_expiry on wy_ops.letter(expires);
create table wy_ops.receipt (
  uid uuid references auth.users(id) on delete cascade,
  letter uuid references wy_ops.letter(id),
  opened timestamptz not null default now(),
  claimed timestamptz,
  primary key(uid,letter)
);
create index receipt_by_letter on wy_ops.receipt(letter);
alter table wy_ops.gm enable row level security;
alter table wy_ops.letter enable row level security;
alter table wy_ops.receipt enable row level security;
revoke all on all tables in schema wy_ops from public, anon, authenticated;

create function public.wy_mail(p_action text default 'list', p_id uuid default null, p_form jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me uuid := auth.uid();
  registered timestamptz;
  gm_ok boolean;
  target uuid;
  gift int;
  days int;
  item wy_ops.letter;
  inbox jsonb;
  audit_log jsonb;
  total bigint;
begin
  select u.created_at, (u.email_confirmed_at is not null and not u.is_anonymous
    and exists(select 1 from wy_ops.gm g where g.uid=u.id))
  into registered,gm_ok from auth.users u where u.id=me;
  if not found or registered is null then raise exception 'auth required' using errcode='42501'; end if;
  if p_action in ('send','withdraw','audit','lookup') and gm_ok is not true then
    raise exception 'gm required' using errcode='42501';
  end if;

  if p_action='lookup' then
    return (select jsonb_build_object('uid',s.user_id,'name',s.payload#>>'{life,character,name}')
      from public.saves s where s.user_id=p_id and s.payload#>>'{life,character,name}' is not null);
  elsif p_action='send' then
    if p_form->>'scope'='one' then
      target := (p_form->>'uid')::uuid;
      if not exists(select 1 from public.saves s where s.user_id=target
        and s.payload#>>'{life,character,name}'=p_form->>'name') then raise exception 'invalid recipient'; end if;
    elsif p_form->>'scope' is distinct from 'all' or p_form->>'confirm' is distinct from '全服發送' then
      raise exception 'confirm audience';
    end if;
    days := (p_form->>'days')::int;
    gift := (p_form->>'jade')::int;
    if days not between 1 and 30 or gift<0 or gift>100000 then raise exception 'invalid terms'; end if;
    insert into wy_ops.letter(id,sender,recipient,title,body,jade,expires)
      values(p_id,me,target,trim(p_form->>'title'),trim(p_form->>'body'),gift,now()+make_interval(days=>days))
      on conflict(id) do nothing;
    if not found then raise exception 'duplicate dispatch'; end if;
  elsif p_action='withdraw' then
    update wy_ops.letter set withdrawn=now(),withdrawn_by=me
      where id=p_id and withdrawn is null and expires>now();
    if not found then raise exception 'not active'; end if;
  elsif p_action in ('read','claim','all') then
    -- Serialize with withdrawal. A second claim cannot change a stamped receipt.
    for item in select l.* from wy_ops.letter l
      where (l.recipient=me or (l.recipient is null and (l.jade=0 or registered<=l.sent)))
      and l.withdrawn is null and l.expires>now()
      and ((p_action='all' and l.jade>0) or l.id=p_id)
      order by l.id for share
    loop
      insert into wy_ops.receipt(uid,letter,claimed)
      values(me,item.id,case when p_action<>'read' and item.jade>0 then now() end)
      on conflict(uid,letter) do update set claimed=excluded.claimed
      where wy_ops.receipt.claimed is null and excluded.claimed is not null;
    end loop;
  elsif p_action not in ('list','audit') then raise exception 'invalid action';
  end if;

  select coalesce(sum(l.jade),0) into total from wy_ops.receipt r join wy_ops.letter l on l.id=r.letter
    where r.uid=me and r.claimed is not null;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',l.id,'title',l.title,'body',l.body,'jade',l.jade,'sent',l.sent,'expires',l.expires,
    'read',r.opened is not null,'claimed',r.claimed is not null,'personal',l.recipient is not null,
    'expired',l.expires<=now() or l.withdrawn is not null) order by l.sent desc),'[]')
    into inbox from wy_ops.letter l left join wy_ops.receipt r on r.uid=me and r.letter=l.id
    where (l.recipient=me or (l.recipient is null and (l.jade=0 or registered<=l.sent)))
      and ((l.withdrawn is null and l.expires>now()) or r.claimed>now()-interval '30 days');
  if p_action in ('send','withdraw','audit') then
    select coalesce(jsonb_agg(q order by q.sent desc),'[]') into audit_log from
      (select l.*, (select count(*) from wy_ops.receipt r where r.letter=l.id and r.claimed is not null) as claims
       from wy_ops.letter l order by sent desc limit 100) q;
  end if;
  return jsonb_build_object('uid',me,'gm',gm_ok,'total',total,'letters',inbox,'audit',audit_log);
end $$;
revoke all on function public.wy_mail(text,uuid,jsonb) from public,anon;
grant execute on function public.wy_mail(text,uuid,jsonb) to authenticated;
