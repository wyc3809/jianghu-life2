// 匿名步驟 SQL 測試（本機 PGlite，不連正式資料庫）
import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec('create role anon;create role authenticated;create role service_role bypassrls;')
await db.exec(readFileSync('supabase/migrations/20270102150000_jianghu_steps.sql','utf8'))
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002'
const send=(d,s,e=[],v='EA0.177.0')=>db.query('select public.jianghu_track($1,$2,$3,$4)',[d,v,JSON.stringify(s),JSON.stringify(e)])
await db.exec('set role anon')
for(const t of ['jianghu_steps','jianghu_client_errors']){await assert.rejects(db.exec(`select * from public.${t}`));await assert.rejects(db.exec(`delete from public.${t}`))}
await send(a,{open:1,month:3});await send(a,{month:2})
await send(b,{open:1,hack:9,month:'x',choice:-4,equip:1e9,death:0.4})
await send(a,{open:1},[],'bad version');await send(a,[1,2],{not:'array'})
const err={key:'0011aabb',message:'TypeError: '+'x'.repeat(400),source:'game.js:1:2'}
await send(a,{},[err,err,{key:'zz',message:'no'},{key:'0011aabc',message:''},5]);await send(b,{},[err])
await db.exec('reset role')
const steps=(await db.query('select device,step,n from public.jianghu_steps order by 1,2')).rows
assert.deepEqual(steps,[{device:a,step:'month',n:5},{device:a,step:'open',n:1},{device:b,step:'equip',n:500},{device:b,step:'open',n:1}])
const errors=(await db.query('select key,length(message) as len,n from public.jianghu_client_errors')).rows
assert.deepEqual(errors,[{key:'0011aabb',len:200,n:3}])
// 錯誤種類有每日上限，已有嘅照計
await db.exec(`insert into public.jianghu_client_errors select (now() at time zone 'Asia/Hong_Kong')::date,'EA0.177.0',lpad(to_hex(i),8,'0'),'m','',1 from generate_series(1,600) i`)
await send(a,{},[{key:'ffffffff',message:'new'},err])
assert.equal((await db.query(`select count(*)::int as c from public.jianghu_client_errors where key='ffffffff'`)).rows[0].c,0)
assert.equal((await db.query(`select n from public.jianghu_client_errors where key='0011aabb'`)).rows[0].n,4)
console.log('匿名步驟 SQL 測試通過')
