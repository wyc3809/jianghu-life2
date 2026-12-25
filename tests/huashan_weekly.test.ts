import { expect, it } from 'vitest';
import { SharedWorldService, type SharedWorld, type SharedRepository, type WorldReceipt } from '../core/online/sharedWorld';
import { createNewLife } from '../core/life/gameState';
import { simulateContestDuel } from '../core/life/duelSim';
import { getHuashanSeasonKey } from '../core/life/huashan';
import { huashanMatchSeed, runHuashanGroup, splitGroups, type OnlineHuashanView } from '../core/online/huashanWeekly';
import type { OnlineBattle } from '../interfaces/online';
import type { ContestantBuild } from '../interfaces/lifeEngine';

const NAMES = ['甲一', '乙二', '丙三', '丁四', '戊五', '己六', '庚七', '辛八', '壬九', '癸十', '子十一'];
const ids = NAMES.map((_, n) => `00000000-0000-4000-8000-${String(n + 1).padStart(12, '0')}`);
const client = '10000000-0000-4000-8000-000000000001';
const WEEK = 7 * 24 * 3600 * 1000;
/** 2026-12-23（週三）香港中午 */
const START = Date.UTC(2026, 11, 23, 4);

function fixture() {
  let state: SharedWorld = { revision: 0, payload: { world: { version: 1, revision: 0, players: {}, battles: [] }, presence: {} } };
  let now = START;
  const receipts = new Map<string, WorldReceipt>();
  const profiles = Object.fromEntries(ids.map((id, i) => {
    const c = createNewLife({ seed: 70 + i, name: NAMES[i]!, skipCoach: true }).character;
    c.martial = 40 + i * 15;
    return [id, c];
  }));
  const repo: SharedRepository = {
    profile: async (id) => structuredClone(profiles[id] ?? null),
    load: async () => structuredClone(state),
    receipt: async (u, r) => structuredClone(receipts.get(u + r) ?? null),
    history: async () => [] as OnlineBattle[],
    confirmed: async () => [],
    save: async (next, expected) => { if (state.revision !== expected) return false; state = structuredClone(next); return true; },
  };
  const service = new SharedWorldService(repo, () => now, () => ({ seed: 42, battleId: '30000000-0000-4000-8000-000000000001' }));
  const call = (i: number, action: string, data: unknown = {}) => service.execute(ids[i]!, { action, clientId: client, data });
  return { call, profiles, state: () => state, advance: (ms: number) => { now += ms; } };
}

it('test_huashan_weekly_報名換週抽籤_全真人並上江湖快報', async () => {
  const f = fixture();
  for (let i = 0; i < 5; i += 1) await f.call(i, 'register', { name: NAMES[i] });
  for (let i = 0; i < 5; i += 1) {
    const v = (await f.call(i, 'huashanJoin')) as OnlineHuashanView;
    expect(v.joined).toBe(true);
  }
  const before = (await f.call(0, 'huashan')) as OnlineHuashanView;
  expect(before.entrants).toBe(5);
  expect(before.last).toBeUndefined();

  f.advance(WEEK);
  const after = (await f.call(0, 'huashan')) as OnlineHuashanView;
  expect(after.season).toBe(getHuashanSeasonKey(new Date(START + WEEK)));
  expect(after.joined).toBe(false);
  expect(after.entrants).toBe(0);
  const last = after.last!;
  expect(last.season).toBe(getHuashanSeasonKey(new Date(START)));
  // 籤表只有真人：五個參賽者，其餘係輪空
  const people = Object.keys(last.group.contestants);
  expect(people.sort()).toEqual(ids.slice(0, 5).sort());
  for (const m of last.group.matches) {
    for (const side of [m.aId, m.bId]) if (side) expect(people).toContain(side);
  }
  const world = f.state().payload.world;
  const places = Object.values(world.huashan!.last!.place).map((p) => p.placement).sort((a, b) => a - b);
  expect(places[0]).toBe(1);
  expect(places[1]).toBe(2);
  expect(Math.max(...places)).toBeLessThanOrEqual(5);
  expect(world.news?.some((n) => n.kind === 'huashan' && n.text.includes('華山論劍'))).toBe(true);
});

it('test_huashan_weekly_一個人報名_唔開賽', async () => {
  const f = fixture();
  await f.call(0, 'register', { name: NAMES[0] });
  await f.call(0, 'huashanJoin');
  f.advance(WEEK);
  const v = (await f.call(0, 'huashan')) as OnlineHuashanView;
  expect(v.last?.place.placement).toBe(0);
  expect(v.last?.group.matches).toEqual([]);
});

it('test_huashan_weekly_未入籍_唔可以報名', async () => {
  const f = fixture();
  await expect(f.call(0, 'huashanJoin')).rejects.toThrow('未有江湖身份');
});

it('test_huashan_weekly_按戰力分組_每組最多八人', () => {
  expect(splitGroups(Array.from({ length: 11 }, (_, i) => i)).map((g) => g.length)).toEqual([6, 5]);
  expect(splitGroups(Array.from({ length: 16 }, (_, i) => i)).map((g) => g.length)).toEqual([8, 8]);
  expect(splitGroups(Array.from({ length: 3 }, (_, i) => i))).toEqual([[0, 1, 2]]);
});

it('test_huashan_weekly_前端重播同伺服器結果一致', async () => {
  const f = fixture();
  for (let i = 0; i < 8; i += 1) await f.call(i, 'register', { name: NAMES[i] });
  for (let i = 0; i < 8; i += 1) await f.call(i, 'huashanJoin');
  f.advance(WEEK);
  const v = (await f.call(3, 'huashan')) as OnlineHuashanView;
  const last = v.last!;
  const fought = last.group.matches.filter((m) => m.aId && m.bId);
  // 八強 4＋四絕 2＋季軍戰 1＋決賽 1
  expect(fought).toHaveLength(8);
  const world = f.state().payload.world;
  const top = Object.values(world.huashan!.last!.place).map((p) => p.placement).filter((p) => p <= 4).sort();
  expect(top).toEqual([1, 2, 3, 4]);
  for (const m of fought) {
    // 前端以自己做「玩家」方重播，勝負要同伺服器一樣
    const meIsA = m.aId === ids[3];
    const a: ContestantBuild = { ...last.group.contestants[m.aId]!, isPlayer: meIsA };
    const b: ContestantBuild = { ...last.group.contestants[m.bId]!, isPlayer: !meIsA && m.bId === ids[3] };
    const r = simulateContestDuel({ title: 't', a, b, seed: huashanMatchSeed(last.season, last.place.group, m.id), aIsPlayer: meIsA });
    expect(r.winnerId).toBe(m.winnerId);
  }
});

it('test_huashan_weekly_單人組_全輪空_冇勝場', () => {
  const builds = Object.fromEntries(ids.slice(0, 2).map((id) => [id, { id, name: id } as unknown as ContestantBuild]));
  // 全部對手都係輪空時唔使模擬：驗證輪空推進同名次
  const solo = runHuashanGroup('2026-W52', 0, [ids[0]!], builds);
  expect(solo.place[ids[0]!]!.placement).toBe(1);
  expect(solo.place[ids[0]!]!.wins).toEqual([]);
});

it('test_huashan_weekly_領獎_每屆一次_玉石按真勝場', async () => {
  const { claimOnlineHuashan } = await import('../core/life/huashan');
  const s = createNewLife({ seed: 9, name: '領獎', skipCoach: true });
  const money = s.character.money;
  const lines = claimOnlineHuashan(s, '2026-W52', 2, [2]);
  expect(lines.join('')).toContain('第 2 名');
  expect(lines.join('')).toContain('免費玉石＋');
  expect(s.character.money).toBeGreaterThan(money);
  expect(s.character.flags.huashan_claimed).toBe('2026-W52');
  const again = claimOnlineHuashan(s, '2026-W52', 2, [2]);
  expect(again).toEqual(['本屆論劍獎勵已經領取。']);
  expect(claimOnlineHuashan(s, '2026-W53', 0, [])).toEqual(['本屆論劍人數不足，未有開賽。']);
});

it('test_huashan_sijue_甲組頭四名按名次輪流擇號_唔可以撞', async () => {
  const { pickSijue, sijueRows } = await import('../core/online/huashanWeekly');
  const { SIJUE_TURN_MS } = await import('../data/redesign/sijueParams');
  const f = fixture();
  for (let i = 0; i < 8; i += 1) await f.call(i, 'register', { name: NAMES[i] });
  for (let i = 0; i < 8; i += 1) await f.call(i, 'huashanJoin');
  f.advance(WEEK);
  await f.call(0, 'huashan');
  const world = f.state().payload.world;
  const s = world.huashan!.sijue!;
  expect(s.order).toHaveLength(4);
  expect(s.order.map((id) => world.huashan!.last!.place[id]!.placement)).toEqual([1, 2, 3, 4]);
  const now = s.openAt;
  // 第二名未輪到
  expect(() => pickSijue(world, s.order[1]!, 'west', now)).toThrow('未輪到你擇號');
  // 非四絕唔可以揀
  const outsider = ids.slice(0, 8).find((id) => !s.order.includes(id))!;
  expect(() => pickSijue(world, outsider, 'east', now)).toThrow('甲組頭四名');
  pickSijue(world, s.order[0]!, 'east', now + 1000);
  expect(() => pickSijue(world, s.order[0]!, 'west', now + 2000)).toThrow('不可更改');
  // 冠軍揀完即刻輪到第二名；唔可以撞
  expect(() => pickSijue(world, s.order[1]!, 'east', now + 3000)).toThrow('已有人擇定');
  pickSijue(world, s.order[1]!, 'north', now + 3000);
  // 第三名過時，第四名可以揀
  const third = sijueRows(s, world.huashan!.last!.place, now + 3000)[2]!;
  pickSijue(world, s.order[3]!, 'south', third.end + 1);
  // 全部輪完：第三名自動派剩低嗰個
  const rows = sijueRows(s, world.huashan!.last!.place, now + 10 * SIJUE_TURN_MS);
  expect(rows.map((r) => r.key)).toEqual(['east', 'north', 'west', 'south']);
  expect(rows[2]!.auto).toBe(true);
  expect(world.news?.some((n) => n.text.includes('自號「東邪」'))).toBe(true);
});

it('test_huashan_sijue_稱號只保留一屆_自動戴上', async () => {
  const { applySijueTitle } = await import('../core/life/huashan');
  const { equippedTitles, activeSijue } = await import('../core/life/titles');
  const s = createNewLife({ seed: 11, name: '四絕', skipCoach: true });
  s.character.flags.equipped_titles = '';
  const week = getHuashanSeasonKey(new Date(START));
  applySijueTitle(s, 'west', week, true);
  expect(activeSijue(s.character, new Date(START))).toBe('west');
  expect(activeSijue(s.character, new Date(START + WEEK))).toBeNull();
  expect(s.character.flags.equipped_titles).toBe('title_sijue_west');
  // 只喺本週有效：用現時時間計，START 嗰週已過咗就唔算
  if (getHuashanSeasonKey() === week) expect(equippedTitles(s).map((t) => t.label)).toContain('西毒');
});
