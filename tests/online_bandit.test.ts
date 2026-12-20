import { expect, it } from 'vitest';
import type { OnlinePlayer, OnlineWorld } from '../interfaces/online';
import { banditSlot, banditStrikeDamage, banditView, ensureBandits, strikeBandit, BanditError } from '../core/online/bandit';
import { BANDITS, BANDIT_SLOT_MS, BANDIT_STRIKE_COOLDOWN_MS, BANDIT_TOP_MUL, BANDIT_MIN_SILVER } from '../data/redesign/banditParams';
import { claimBanditRewards } from '../core/life/banditRewards';
import { createNewLife } from '../core/life/gameState';

const T0 = BANDIT_SLOT_MS * 1000;
function world(rooms: Record<string, string>, tier = 3): OnlineWorld {
  const players: Record<string, OnlinePlayer> = {};
  for (const [id, room] of Object.entries(rooms)) {
    const character = createNewLife({ seed: id.length, skipCoach: true }).character;
    character.name = id; character.cultivation = { ...character.cultivation, tier };
    players[id] = { id, character, rank: 1, protectedUntil: 0, onlineUntil: T0 + 1e9, busy: null, rewardAt: 0, offlineAccruedMs: 0, pendingOnline: 0, pendingOffline: 0, onlineRemainder: 0, offlineRemainder: 0, silver: 0, live: { joined: true, red: false, room } };
  }
  return { version: 1, revision: 0, players, battles: [] };
}

it('test_bandit_每個野外頻道每兩小時刷一隻_未打倒換時段就逃走', () => {
  const w = world({ a: 'road' });
  ensureBandits(w, T0);
  expect(Object.keys(w.bandits!).sort()).toEqual(BANDITS.map(b => b.room).sort());
  strikeBandit(w, T0, 'a', 0.5);
  expect(w.bandits!.road.hp).toBeLessThan(w.bandits!.road.maxHp);
  ensureBandits(w, T0 + BANDIT_SLOT_MS);
  expect(w.bandits!.road.slot).toBe(banditSlot(T0) + 1);
  expect(w.bandits!.road.hp).toBe(w.bandits!.road.maxHp);
  expect(w.players.a.banditRewards).toBeUndefined();
});

it('test_bandit_安全頻道唔可以出手_冷卻五分鐘', () => {
  const w = world({ a: 'qiandeng', b: 'road' });
  expect(() => strikeBandit(w, T0, 'a', 0.5)).toThrow(BanditError);
  strikeBandit(w, T0, 'b', 0.5);
  expect(() => strikeBandit(w, T0 + BANDIT_STRIKE_COOLDOWN_MS - 1, 'b', 0.5)).toThrow(BanditError);
  expect(() => strikeBandit(w, T0 + BANDIT_STRIKE_COOLDOWN_MS, 'b', 0.5)).not.toThrow();
  expect(banditView(w, 'a', T0)).toBeNull();
  expect(banditView(w, 'b', T0)?.myDamage).toBeGreaterThan(0);
});

it('test_bandit_境界高過頻道門檻越多傷害越高_有上限', () => {
  expect(banditStrikeDamage(1, 'road', 0.5)).toBe(100);
  expect(banditStrikeDamage(3, 'road', 0.5)).toBe(130);
  expect(banditStrikeDamage(20, 'road', 0.5)).toBe(banditStrikeDamage(7, 'road', 0.5));
  expect(banditStrikeDamage(0, 'road', 0)).toBe(85);
});

it('test_bandit_打倒按傷害分獎_前列加成_前端只領一次', () => {
  const w = world({ a: 'road', b: 'road' }, 7);
  ensureBandits(w, T0);
  w.bandits!.road.hp = 300;
  strikeBandit(w, T0, 'b', 0.5);
  const r = strikeBandit(w, T0 + 1, 'a', 0.5);
  expect(r.defeated).toBe(true);
  expect(w.news?.at(-1)).toMatchObject({ kind: 'bandit' });
  expect(w.news?.at(-1)?.text).toContain('合力擊退');
  expect(() => strikeBandit(w, T0 + BANDIT_STRIKE_COOLDOWN_MS * 2, 'b', 0.5)).toThrow(BanditError);
  const [rb] = w.players.b.banditRewards!, [ra] = w.players.a.banditRewards!;
  expect(rb.rank).toBe(1);
  expect(rb.silver).toBeGreaterThanOrEqual(Math.round(BANDIT_MIN_SILVER * BANDIT_TOP_MUL));
  expect(ra.seq).toBe(rb.seq);
  const life = createNewLife({ seed: 3, skipCoach: true });
  const money = life.character.money;
  expect(claimBanditRewards(life, w.players.a.banditRewards)).toHaveLength(1);
  expect(life.character.money).toBe(money + ra.silver);
  expect(claimBanditRewards(life, w.players.a.banditRewards)).toEqual([]);
});
