import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import {
  challengeWorldBoss,
  claimWorldBossReward,
  markWorldBossSharedWin,
  simulateWorldBossFight,
  worldBossFor,
  worldBossStatus,
  worldBossTierIndex,
  worldBossWeek,
} from '../core/life/worldBoss';
import { forgeTableCount } from '../core/life/forge';
import { WorldBossService, worldBossPoolFor, worldBossRankTiers, type WorldBossWorld } from '../core/online/worldBoss';
import { WORLD_BOSS_DAILY_TRIES, WORLD_BOSS_POOL_FLOOR, WORLD_BOSS_POOL_FILL, WORLD_BOSS_TIERS } from '../data/redesign/worldBossParams';
import type { LifeGameState } from '../interfaces/lifeEngine';

// 2026-11-25（週三）香港中午
const NOW = Date.UTC(2026, 10, 25, 4);
const WEEK_MS = 7 * 86400_000;

function fresh(seed: number): LifeGameState {
  initRng(seed);
  const s = createNewLife({ seed, skipCoach: true } as never);
  s.pending = null;
  s.character.cultivation = { xp: 0, tier: 6 };
  s.character.martial = 300;
  return s;
}

describe('世界首領（單機）', () => {
  it('test_world_boss_week_starts_monday_4am_hong_kong', () => {
    const w = worldBossWeek(NOW);
    expect(new Date(w.startMs).toISOString()).toBe('2026-11-22T20:00:00.000Z');
    expect(worldBossWeek(w.startMs).index).toBe(w.index);
    expect(worldBossWeek(w.startMs - 1).index).toBe(w.index - 1);
  });

  it('test_world_boss_same_boss_for_everyone_and_rotates_weekly', () => {
    const w = worldBossWeek(NOW).index;
    expect(worldBossFor(w).entry.id).toBe(worldBossFor(w).entry.id);
    expect(worldBossFor(w).entry.id).not.toBe(worldBossFor(w + 1).entry.id);
  });

  it('test_world_boss_fight_deterministic_by_seed', () => {
    const a = simulateWorldBossFight(fresh(1), 3000, 77);
    const b = simulateWorldBossFight(fresh(1), 3000, 77);
    expect(a).toEqual(b);
    expect(a.damage).toBeGreaterThan(0);
    expect(a.sec).toBeLessThanOrEqual(90);
  });

  it('test_world_boss_three_tries_per_day', () => {
    const s = fresh(2);
    for (let i = 0; i < WORLD_BOSS_DAILY_TRIES; i++) expect(challengeWorldBoss(s, NOW).ok).toBe(true);
    const r = challengeWorldBoss(s, NOW);
    expect(r.ok).toBe(false);
    expect(worldBossStatus(s, NOW + 86400_000).triesLeft).toBe(WORLD_BOSS_DAILY_TRIES);
  });

  it('test_world_boss_weekly_reward_by_rank_tier_once', () => {
    // 2026-12-24：全服模式論功按排名段
    const s = fresh(3);
    challengeWorldBoss(s, NOW, { ratio: 0.001, rankTier: 2 });
    expect(claimWorldBossReward(s, NOW)).toBeNull();
    const claim = claimWorldBossReward(s, NOW + WEEK_MS)!;
    expect(claim.tables).toEqual(WORLD_BOSS_TIERS[2]!.tables);
    expect(forgeTableCount(s, 'mythic')).toBe(1);
    expect(claimWorldBossReward(s, NOW + WEEK_MS)).toBeNull();
  });

  it('test_world_boss_server_final_tier_overrides_projection', () => {
    const s = fresh(8);
    challengeWorldBoss(s, NOW, { ratio: 0.5, rankTier: 4 });
    const claim = claimWorldBossReward(s, NOW + WEEK_MS, 'mythic', { tier: 1, sharedWin: false })!;
    expect(claim.tables).toEqual(WORLD_BOSS_TIERS[1]!.tables);
  });

  it('test_world_boss_shared_win_adds_bonus_table', () => {
    const s = fresh(4);
    challengeWorldBoss(s, NOW, { ratio: 0.01 });
    expect(markWorldBossSharedWin(s, NOW)).toBe(true);
    const claim = claimWorldBossReward(s, NOW + WEEK_MS, 'mythic')!;
    expect(claim.tables).toEqual(['mythic']);
  });

  it('test_world_boss_tier_index_boundaries', () => {
    expect(worldBossTierIndex(0)).toBe(-1);
    expect(worldBossTierIndex(WORLD_BOSS_TIERS[0]!.minRatio)).toBe(0);
    expect(worldBossTierIndex(1)).toBe(WORLD_BOSS_TIERS.length - 1);
  });
});

describe('世界首領（全服）', () => {
  function service(life: LifeGameState) {
    let world: WorldBossWorld = { revision: 0, payload: { week: 0, pool: 0, defeated: false, contributors: {} } };
    const receipts = new Map<string, unknown>();
    const svc = new WorldBossService({
      load: async () => structuredClone(world),
      profile: async () => structuredClone(life),
      receipt: async (u, id) => (receipts.has(`${u}:${id}`) ? { user_id: u, request_id: id, input: JSON.stringify({ action: 'challenge' }), result: receipts.get(`${u}:${id}`) } : null),
      save: async (w, expected, receipt) => {
        if (world.revision !== expected) return false;
        world = { revision: expected + 1, payload: structuredClone(w.payload) };
        if (receipt) receipts.set(`${receipt.user_id}:${receipt.request_id}`, receipt.result);
        return true;
      },
    }, () => NOW, () => 42);
    return { svc, get world() { return world; } };
  }
  const user = '00000000-0000-4000-8000-000000000001';

  it('test_shared_world_boss_server_computes_damage_and_drains_pool', async () => {
    const h = service(fresh(5));
    const o = await h.svc.execute(user, { action: 'overview' }) as { poolLeft: number };
    expect(o.poolLeft).toBe(WORLD_BOSS_POOL_FLOOR);
    const r = await h.svc.execute(user, { action: 'challenge', requestId: 'req-00000001' }) as { damage: number; ratio: number; overview: { poolLeft: number; me: { rank?: number; rankTier?: number } } };
    expect(r.ratio).toBeGreaterThan(0);
    expect(r.overview.poolLeft).toBeCloseTo(WORLD_BOSS_POOL_FLOOR - r.damage, 6);
    expect(r.overview.me.rank).toBe(1);
    expect(r.overview.me.rankTier).toBe(6);
  });

  it('test_world_boss_rank_tiers_by_share', () => {
    const users = Array.from({ length: 20 }, (_, i) => `u${i}`);
    const t = worldBossRankTiers(users);
    expect(t.u0).toBe(6);
    expect(t.u1).toBe(3);
    expect(t.u3).toBe(2);
    expect(t.u6).toBe(1);
    expect(t.u10).toBe(0);
    expect(t.u19).toBe(0);
  });

  it('test_world_boss_pool_follows_last_week_players_and_damage', () => {
    expect(worldBossPoolFor(undefined)).toBe(WORLD_BOSS_POOL_FLOOR);
    expect(worldBossPoolFor({ participants: 2, perFight: 100 })).toBe(WORLD_BOSS_POOL_FLOOR);
    expect(worldBossPoolFor({ participants: 100, perFight: 20000 })).toBe(Math.round(100 * 20000 * WORLD_BOSS_DAILY_TRIES * 7 * WORLD_BOSS_POOL_FILL));
  });

  it('test_world_boss_week_rotation_freezes_rank_tiers_for_claim', async () => {
    const h = service(fresh(9));
    await h.svc.execute(user, { action: 'challenge', requestId: 'req-30000001' });
    const later = new WorldBossService({
      load: async () => structuredClone(h.world),
      profile: async () => fresh(9),
      receipt: async () => null,
      save: async () => true,
    }, () => NOW + WEEK_MS, () => 1);
    const o = await later.execute(user, { action: 'overview' }) as { me: { lastWeekTier?: number }; poolMax: number };
    expect(o.me.lastWeekTier).toBe(6);
    // 新一週重新計池：唔會低過底線，亦唔會帶住上週打剩嘅數
    expect(o.poolMax).toBeGreaterThanOrEqual(WORLD_BOSS_POOL_FLOOR);
  });

  it('test_shared_world_boss_rejects_client_damage_and_repeats_receipt', async () => {
    const h = service(fresh(6));
    await expect(h.svc.execute(user, { action: 'challenge', requestId: 'req-00000002', data: { damage: 1e9 } })).rejects.toThrow();
    const a = await h.svc.execute(user, { action: 'challenge', requestId: 'req-00000003' });
    const b = await h.svc.execute(user, { action: 'challenge', requestId: 'req-00000003' });
    expect(b).toEqual(a);
    expect(h.world.payload.contributors[user]!.tries).toBe(1);
  });

  it('test_shared_world_boss_daily_limit', async () => {
    const h = service(fresh(7));
    for (let i = 0; i < WORLD_BOSS_DAILY_TRIES; i++) await h.svc.execute(user, { action: 'challenge', requestId: `req-1000000${i}` });
    await expect(h.svc.execute(user, { action: 'challenge', requestId: 'req-20000000' })).rejects.toThrow('今日挑戰次數已用完');
  });
});
