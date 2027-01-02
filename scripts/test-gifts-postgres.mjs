// 好友送禮 SQL 測試（本機 PGlite，不連正式資料庫）
import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite(),id=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,[a,b,c]=[1,2,3].map(id)
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;grant usage on schema auth,public to service_role;
create table auth.users(id uuid primary key);create table public.jianghu_friends(requester uuid,target uuid,accepted_at timestamptz);create table public.noted(u uuid);
create function public.notify_jianghu_live(p uuid[]) returns void language sql as $$insert into public.noted select unnest(p)$$;grant all on all tables in schema public to service_role;`)
for(let i=1;i<=9;i++)await db.query('insert into auth.users values($1)',[id(i)])
for(let i=2;i<=9;i++)await db.query('insert into public.jianghu_friends values($1,$2,$3)',[i%2?id(i):a,i%2?a:id(i),i===3?null:new Date()])
await db.exec(readFileSync('supabase/migrations/20270102180000_jianghu_friend_gifts.sql','utf8'))
await db.exec('set role authenticated');await assert.rejects(db.exec('select * from public.jianghu_friend_gifts'));await assert.rejects(db.query(`select public.jianghu_gifts_action($1,'gifts','{}')`,[a]));await db.exec('reset role;set role service_role')
const act=async(u,op='gifts',d={})=>(await db.query('select public.jianghu_gifts_action($1,$2,$3) as d',[u,op,JSON.stringify(d)])).rows[0].d
// 未答應、非好友都唔可以送；重覆送只計一份，通知一次
await assert.rejects(act(a,'giftSend',{target:c}),/只可送禮給好友/);await assert.rejects(act(b,'giftSend',{target:c}),/只可送禮給好友/)
assert.deepEqual((await act(a,'giftSend',{target:b})).sent,[b]);await act(a,'giftSend',{target:b})
assert.equal((await db.query('select count(*)::int n from public.noted')).rows[0].n,1)
assert.deepEqual((await act(b)).waiting,[a]);assert.equal((await act(b,'giftClaim')).claimed,1);assert.equal((await act(b,'giftClaim')).claimed,1)
// 七人送，只收五份；兩次收都唔超出
for(const i of [2,4,5,6,7,8,9])await act(id(i),'giftSend',{target:a})
let r=await act(a,'giftClaim');assert.equal(r.claimed,5);assert.equal(r.waiting.length,2);r=await act(a,'giftClaim');assert.equal(r.claimed,5);assert.equal(r.waiting.length,2)
// 翌日可收昨日餘下；前日嘅就過期
await db.exec('update public.jianghu_friend_gifts set day=day-1,claimed_day=claimed_day-1')
r=await act(a,'giftClaim');assert.equal(r.claimed,2);assert.deepEqual(r.waiting,[]);assert.deepEqual(r.sent,[])
await act(a,'giftSend',{target:b});await db.exec('update public.jianghu_friend_gifts set day=day-2 where claimed_day is null');assert.deepEqual((await act(b)).waiting,[])
console.log('好友送禮 SQL 測試通過');await db.close()
