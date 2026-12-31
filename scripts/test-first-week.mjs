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
await db.exec(readFileSync('supabase/migrations/20261231090000_first_week.sql','utf8'))
const week=async(day=0)=>(await db.query('select public.wy_first_week($1) result',[day])).rows[0].result
const move=async n=>db.exec(`reset role;update wy_ops.first_week set started=now()-interval '${n} days' where uid='${a}';set role authenticated;`)
await db.exec(`insert into public.saves values('${b}','{"life":null}');set role authenticated;set test.uid='${b}'`)
assert.equal(await week(1),null)
await assert.rejects(db.exec('select * from wy_ops.first_week'))
await db.exec(`reset role;update public.saves set payload='{"life":{"character":{"name":"乙"}}}' where user_id='${b}';insert into public.saves values('${gm}','{"life":{"character":{"name":"丙"}}}')`)
assert.equal((await db.query('select count(*)::int n from wy_ops.first_week')).rows[0].n,2)
await db.exec(`set role authenticated;set test.uid='${a}'`)
assert.equal((await week(2)).awarded,0)
assert.equal((await week(1)).awarded,60)
assert.equal((await week(1)).awarded,0)
await move(2)
assert.equal((await week(2)).awarded,0)
await db.exec(`reset role;update public.saves set payload='{"life":{"character":{"name":"甲","flags":{"spar_stage":11,"spar_foes_total":60,"harvest_claims":1},"cultivation":{"tier":1},"stats":{"monthsLived":4}}}}' where user_id='${a}';set role authenticated`)
assert.equal((await week(2)).awarded,60)
assert.equal((await week(4)).awarded,0)
await move(6)
await db.exec(`reset role;update public.saves set payload='{"life":{"character":{"name":"甲二"}}}' where user_id='${a}';set role authenticated`)
for(let i=3;i<=7;i++)assert.ok((await week(i)).awarded>0)
assert.equal((await week()).total,660)
assert.equal((await db.query('select public.wy_mail() as b')).rows[0].b.total,660)
await move(7)
assert.equal((await week(7)).day,8)
await db.exec(`reset role;update wy_ops.first_week set started=now()-interval '7 days' where uid='${b}';set role authenticated;set test.uid='${b}'`)
assert.equal((await week(1)).total,0)
await db.exec(`reset role;set role anon`)
await assert.rejects(week(1))
console.log('first week passed')
await db.close()
