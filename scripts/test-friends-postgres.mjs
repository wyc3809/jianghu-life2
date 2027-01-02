// 好友 SQL 整合測試（本機 PGlite，不連正式資料庫）
import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
const id=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`
const [a,b,c,out]=[1,2,3,999].map(id)
const all=Array.from({length:80},(_,i)=>id(i+1))
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;grant usage on schema auth,public to service_role;
create table auth.users(id uuid primary key);create table public.jianghu_world(id int primary key,payload jsonb);
create table public.jianghu_chat_blocks(user_id uuid,blocked uuid,primary key(user_id,blocked));
create table public.noted(u uuid);
create function public.notify_jianghu_live(p uuid[]) returns void language sql as $$insert into public.noted select unnest(p)$$;
grant all on all tables in schema public to service_role;`)
for(const u of [...all,out])await db.query('insert into auth.users values($1)',[u])
const players=Object.fromEntries(all.map((u,i)=>[u,{live:{joined:true},character:{name:'俠'+(i+1)}}]))
players[out]={live:{joined:false},character:{name:'外人'}}
await db.query('insert into public.jianghu_world values(1,$1)',[JSON.stringify({world:{players}})])
await db.exec(readFileSync('supabase/migrations/20270102090000_jianghu_friends.sql','utf8'))
await db.exec('set role authenticated')
await assert.rejects(db.exec('select * from public.jianghu_friends'))
await assert.rejects(db.query(`select public.jianghu_friends_action($1,'friends','{}')`,[a]))
await db.exec('reset role;set role service_role')
const act=async(u,op='friends',d={})=>(await db.query('select public.jianghu_friends_action($1,$2,$3) as d',[u,op,JSON.stringify(d)])).rows[0].d
const names=l=>l.map(x=>x.name)
assert.deepEqual(await act(a),{friends:[],incoming:[],outgoing:[]})
await assert.rejects(act(out),/加入同遊/)
await assert.rejects(act(a,'friendAsk',{target:a}),/自己/)
await assert.rejects(act(a,'friendAsk',{target:out}),/尚未加入/)
await act(a,'friendAsk',{target:b});await act(a,'friendAsk',{target:b})
assert.deepEqual(names((await act(b)).incoming),['俠1']);assert.deepEqual(names((await act(a)).outgoing),['俠2'])
await act(b,'friendAnswer',{target:a,accept:true})
assert.deepEqual(names((await act(a)).friends),['俠2']);assert.deepEqual(names((await act(b)).friends),['俠1'])
// 第三者看不到，也不能代答
assert.deepEqual((await act(c)).friends,[])
await assert.rejects(act(c,'friendAnswer',{target:a,accept:true}),/撤回/)
// 婉拒：申請人一日內不可再問，撤回亦不可繞過；對方反過來申請即成好友
await act(a,'friendAsk',{target:c});await act(c,'friendAnswer',{target:a,accept:false})
assert.deepEqual((await act(a)).outgoing,[]);await act(a,'friendRemove',{target:c})
await assert.rejects(act(a,'friendAsk',{target:c}),/過一日/)
assert.equal((await act(c,'friendAsk',{target:a})).friend,true)
// 已成好友再婉拒不影響
await act(c,'friendAnswer',{target:a,accept:false});assert.equal((await act(a)).friends.length,2)
// 屏蔽即解除，並不可再申請
await db.query('insert into public.jianghu_chat_blocks values($1,$2)',[c,a])
assert.equal((await act(a)).friends.length,1);await assert.rejects(act(a,'friendAsk',{target:c}),/無法/)
await act(b,'friendRemove',{target:a});assert.equal((await act(a)).friends.length,0)
// 申請上限二十、好友上限五十
for(let i=4;i<24;i++)await act(a,'friendAsk',{target:id(i)})
await assert.rejects(act(a,'friendAsk',{target:id(24)}),/太多/)
for(let i=4;i<54;i++){await act(id(i),'friendAsk',{target:b});await act(b,'friendAnswer',{target:id(i),accept:true})}
await act(id(60),'friendAsk',{target:b});await assert.rejects(act(b,'friendAnswer',{target:id(60),accept:true}),/你的好友已滿/)
assert.equal((await act(b)).friends.length,50)
await db.exec('reset role');await db.query('delete from auth.users where id=$1',[id(4)])
assert.equal((await db.query('select count(*)::int n from public.jianghu_friends where requester=$1 or target=$1',[id(4)])).rows[0].n,0)
console.log('friends SQL passed');await db.close()
