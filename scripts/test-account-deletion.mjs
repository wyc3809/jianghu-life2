/**
 * 刪除帳戶整合測試（隔離本機 PostgreSQL，唔掂正式資料庫）。
 * 用法：PGHOST=/tmp/pgt PGPORT=5544 PGUSER=postgres node scripts/test-account-deletion.mjs
 * 會喺目標伺服器新建再刪除 jianghu_delete_test 資料庫。
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const DB = 'jianghu_delete_test';
assert.match(process.env.PGHOST ?? '', /^\//, '只准用本機 socket');
const psql = (sql, db = DB) => execFileSync('psql', ['-X', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-d', db], { input: sql, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const json = (sql) => JSON.parse(psql(sql));
const lit = (v) => `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb`;
psql(`drop database if exists ${DB}`, 'postgres'); psql(`create database ${DB}`, 'postgres');
try {
  psql(`do $$ begin create role anon; exception when duplicate_object then null; end $$; do $$ begin create role authenticated; exception when duplicate_object then null; end $$; do $$ begin create role service_role; exception when duplicate_object then null; end $$;
    create schema auth; create publication supabase_realtime; grant usage on schema auth to authenticated;
    create table auth.users(id uuid primary key, email text, created_at timestamptz default now(), email_confirmed_at timestamptz default now(), is_anonymous boolean default false);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid', true),'')::uuid$$;`);
  psql(readFileSync('supabase/schema.sql', 'utf8'));
  for (const f of readdirSync('supabase/migrations').sort()) psql(readFileSync(`supabase/migrations/${f}`, 'utf8'));

  const [me, a, b, solo] = ['1', '2', '3', '4'].map((n) => `${n.repeat(8)}-${n.repeat(4)}-4${n.repeat(3)}-8${n.repeat(3)}-${n.repeat(12)}`);
  const bid = '99999999-9999-4999-8999-999999999999', safe = '88888888-8888-4888-8888-888888888888', NAME = '刪除者甲';
  for (const id of [me, a, b, solo]) psql(`insert into auth.users(id) values('${id}'); insert into public.saves(user_id,payload) values('${id}', ${lit({ life: { character: { name: id === me ? NAME : id[0] } } })});`);
  const player = (id, rank, busy = null) => ({ id, rank, busy, character: { name: id === me ? NAME : id[0] }, enemies: id === a ? [{ id: me, name: NAME }, { id: b, name: '乙' }] : undefined });
  const battle = (id, x, y) => ({ id, attacker: x, defender: y, settledAt: null, startedAt: 1, characters: { [x]: { name: x === me ? NAME : x[0] } } });
  psql(`update public.jianghu_world set payload=${lit({ presence: { [`${me}:t`]: { user: me, until: 1 }, [`${a}:t`]: { user: a, until: 1 } }, world: { version: 1, revision: 0,
    players: { [me]: player(me, 1, bid), [a]: player(a, 2, bid), [b]: player(b, 3, safe) }, battles: [battle(bid, me, a), battle(safe, b, a)],
    news: [{ seq: 1, text: `${NAME}勝`, who: [me] }, { seq: 2, text: '乙勝', who: [b] }], bandits: { x: { damage: { [me]: 5 }, names: { [me]: NAME, [a]: '甲' } } },
    huashan: { season: 's', entrants: [me, a], sijue: { order: [me], names: { [me]: NAME }, picks: { [me]: { key: 'k', at: 1 } } }, last: { season: 'p', groups: [{ name: '甲', contestants: { [me]: { id: me, name: NAME }, [a]: { id: a, name: '二' } }, matches: [{ aId: me, bId: a }] }], place: { [me]: { group: 0, placement: 1 } } } } } })};
    insert into public.jianghu_world_battles values('${bid}','${me}','${a}',1,null,'{}'),('${safe}','${b}','${a}',1,null,'{}');
    insert into public.jianghu_world_receipts(user_id,request_id,input,result) values('${me}','r','i','{}'),('${a}','r','i','{}');`);
  const member = (id, guildId, role, joinedAt) => ({ id, guildId, role, joinedAt, name: id === me ? NAME : id[0] });
  psql(`update public.jianghu_guild_world set payload=${lit({ guilds: { g1: { id: 'g1', leader: me, log: [{ at: 1, text: `${NAME}立幫。` }], co: { by: [me, a] } }, g2: { id: 'g2', leader: solo, log: [] } },
    members: { [me]: member(me, 'g1', 'leader', 1), [a]: member(a, 'g1', 'member', 2), [b]: member(b, 'g1', 'elder', 3), [solo]: member(solo, 'g2', 'leader', 1) }, activity: { [me]: { day: 1 } },
    applications: { [me]: { user: me, guildId: 'g2' } }, cities: { c1: { id: 'c1', guildId: 'g1', defenderId: me, defender: { name: NAME } }, c2: { id: 'c2', guildId: 'g2', defenderId: solo, defender: { name: '4' } } }, reports: [] })} where id=1;
    update public.jianghu_sect_world set payload=${lit({ term: 1, members: { [me]: { id: me, name: NAME, sectId: 's' }, [a]: { id: a } }, ranks: { s: [me, a] }, teams: {}, matches: [] })} where id=1;
    update public.jianghu_world_boss set payload=${lit({ v: 2, week: 1, pool: 5, defeated: false, contributors: { [me]: { name: NAME }, [a]: { name: 'x' } }, last: { week: 0, tiers: { [me]: 6, [a]: 0 } } })} where id=1;
    insert into wy_ops.letter(id,recipient,title,body,jade,expires) values('${bid}','${me}','t','b',5,now()+interval '1 day'),('${safe}',null,'全','b',5,now()+interval '1 day');
    insert into wy_ops.receipt(uid,letter,claimed) values('${me}','${bid}',now()),('${me}','${safe}',now()),('${a}','${safe}',now()); insert into wy_ops.first_week(uid) values('${me}') on conflict do nothing;
    insert into public.jianghu_chat_messages(id,sender,room,name,body,created_at,sihai_guests) values('${bid}','${me}','sihai','${NAME}','x',now(),null),('${safe}','${a}','sihai','2','y',now(),array['${me}','${b}']::uuid[]);`);

  const call = (uid, target) => psql(`set role authenticated; set test.uid='${uid ?? ''}'; select public.delete_own_jianghu_account('${target}');`);
  const before = psql(`select md5(string_agg(payload::text,'')) from public.jianghu_world`);
  assert.throws(() => call(a, me), /Account mismatch/);
  assert.throws(() => call(null, me), /Account mismatch/);
  assert.throws(() => psql(`set role anon; select public.delete_own_jianghu_account('${me}')`), /permission denied/);
  assert.throws(() => psql(`set role authenticated; select public.jianghu_mask_player('{}','x')`), /permission denied/);
  assert.equal(psql(`select md5(string_agg(payload::text,'')) from public.jianghu_world`), before);

  assert.equal(call(me, me), 't');
  // 全庫搜尋：除咗會武代表編號同華山賽果編號，唔可以再搵到名或者帳戶編號
  const tables = json(`select jsonb_agg(table_schema||'.'||table_name) from information_schema.tables where table_schema in ('public','wy_ops','auth') and table_type='BASE TABLE'`);
  for (const t of tables) {
    const rows = psql(`select coalesce(string_agg(x::text,''),'') from ${t} x`);
    assert.ok(!rows.includes(NAME), `${t} 仍有名`);
    if (t !== 'public.jianghu_world') assert.ok(!rows.includes(me), `${t} 仍有編號`);
  }
  const w = json(`select payload->'world' from public.jianghu_world`);
  assert.deepEqual(Object.keys(w.players).sort(), [a, b]);
  assert.deepEqual([w.players[a].rank, w.players[b].rank], [1, 2]);
  assert.equal(w.players[a].busy, null); assert.equal(w.players[b].busy, safe);
  assert.deepEqual(w.players[a].enemies.map((e) => e.id), [b]);
  assert.deepEqual(w.battles.map((x) => x.id), [safe]); assert.deepEqual(w.news.map((n) => n.seq), [2]);
  assert.deepEqual(w.huashan.entrants, [a]);
  assert.equal(w.huashan.last.groups[0].contestants[me].name, '已離江湖'); assert.equal(w.huashan.last.groups[0].contestants[a].name, '二');
  assert.equal(w.huashan.last.groups[0].name, '甲'); assert.equal(w.bandits.x.names[a], '甲');
  const g = json(`select payload from public.jianghu_guild_world`);
  assert.equal(g.guilds.g1.leader, b); assert.equal(g.members[b].role, 'leader'); assert.deepEqual(g.guilds.g1.co.by, [a]);
  assert.equal(g.cities.c1.guildId, 'g1'); assert.equal(g.cities.c1.defender, null);
  assert.equal(psql(`select string_agg(revision::text,',') from (select revision from public.jianghu_world union all select revision from public.jianghu_guild_world union all select revision from public.jianghu_sect_world union all select revision from public.jianghu_world_boss) r`), '1,1,1,1');
  assert.equal(psql('select count(*) from public.saves'), '3'); assert.equal(psql('select count(*) from wy_ops.receipt'), '1');
  // 獨自一人嘅幫會解散，城池變回無主；重覆刪除回傳 false
  assert.equal(call(solo, solo), 't');
  const g2 = json(`select payload from public.jianghu_guild_world`);
  assert.equal(g2.guilds.g2, undefined); assert.equal(g2.cities.c2.guildId, null);
  assert.equal(call(solo, solo), 'f');
  console.log('刪除帳戶整合測試通過');
} finally { psql(`drop database if exists ${DB}`, 'postgres'); }
