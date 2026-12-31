import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
const [gm,a,b,msg,one,after,notice]=Array.from({length:7},()=>crypto.randomUUID())
await db.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key, created_at timestamptz default now(),email_confirmed_at timestamptz default now(), is_anonymous boolean default false);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create table public.saves(user_id uuid,payload jsonb);
insert into auth.users(id) values('${gm}'),('${a}'),('${b}');
insert into public.saves values('${a}','{"life":{"character":{"name":"甲"}}}');`)
await db.exec(readFileSync('supabase/migrations/20261231080000_jianghu_mail.sql','utf8'))
await db.exec(`insert into wy_ops.gm values('${gm}');set role authenticated;`)
async function rpc(user,op='list',id=null,f={}){
 await db.exec(`set test.uid='${user}'`)
 return (await db.query('select public.wy_mail($1,$2,$3) as data',[op,id,JSON.stringify(f)])).rows[0].data
}
let form={title:'測試',body:'甲',jade:50,days:2,scope:'all',confirm:'全服發送'}
await assert.rejects(db.exec('select * from wy_ops.gm'))
await assert.rejects(rpc(a,'send',msg,form))
await assert.rejects(rpc(gm,'send',msg,{...form,confirm:''}))
await rpc(gm,'send',msg,form)
await assert.rejects(rpc(gm,'send',msg,form))
assert.equal((await rpc(gm,'lookup',a)).name,'甲')
await rpc(gm,'send',one,{...form,scope:'one',uid:a,name:'甲',jade:7})
assert.equal((await rpc(b,'claim',one)).total,0)
assert.equal((await rpc(a,'read',one)).total,0)
assert.equal((await rpc(a,'claim',one)).total,7)
assert.equal((await rpc(a,'claim',one)).total,7)
assert.equal((await rpc(a,'all')).total,57)
assert.equal((await rpc(a,'all')).total,57)
await db.exec(`reset role;insert into auth.users(id,created_at) values('${after}',now()+interval '1 day');set role authenticated`)
assert.equal((await rpc(after,'all')).total,0)
await rpc(gm,'send',notice,{...form,jade:0})
assert.equal((await rpc(after)).letters.length,1)
await rpc(gm,'withdraw',msg)
assert.equal((await rpc(b,'claim',msg)).total,0)
assert.equal((await rpc(a)).total,57)
await db.exec(`reset role;update wy_ops.letter set expires=now()-interval '1 day';set role authenticated`)
assert.equal((await rpc(b)).letters.length,0)
assert.equal((await rpc(a)).total,57)
assert.equal((await rpc(gm,'audit')).audit.length,3)
console.log('mail SQL passed');await db.close()
