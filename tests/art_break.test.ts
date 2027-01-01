import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { emptyAncestry } from '../core/life/ancestry';
import { artBreakProgress, artBreaks, breakArt } from '../core/life/artBreak';
import { addCollectionVolume } from '../core/life/volumes';
import { settleLifeIntoAccount } from '../core/life/accountSettle';
import { artGradePower } from '../core/life/artGradePower';
import { baseQiCap, raiseBaseMaxQi } from '../core/life/equipment';
import { claimWorldBossReward, worldBossFoe, worldBossTierIndex, worldBossWeek } from '../core/life/worldBoss';
import { worldBossRankTiers } from '../core/online/worldBoss';
import { ART_BREAK_BONUS, ART_BREAK_COSTS } from '../data/redesign/gateParams';
import { WORLD_BOSS_RANK_TIERS, WORLD_BOSS_TIERS } from '../data/redesign/worldBossParams';
import { PAGES_PER_DUPLICATE } from '../data/redesign/testParams';
import { ancestryMetaSchema } from '../interfaces/ancestry';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';

const ID = 'pr_blood_lotus', ALL = [1, 2, 3, 4, 5, 6, 7];
const full = () => { const m = emptyAncestry(); m.pages = 0; m.manuals = { [ID]: { stars: 0, copies: 0, vols: [...ALL] }, art_cold_palm: { stars: 0, copies: 0, vols: [...ALL] } }; return m; };
const life = () => createNewLife({ seed: 5, skipCoach: true });

describe('武學突破', () => {
  it('test_duplicates_become_break_stock_only_for_complete_jade_or_diamond_arts', () => {
    const m = full();
    addCollectionVolume(m, ID, 3);
    expect(m.manuals![ID]!.extra).toBe(1);
    expect(m.pages).toBe(0);
    addCollectionVolume(m, 'art_cold_palm', 3);
    expect(m.pages).toBe(PAGES_PER_DUPLICATE);
    m.manuals![ID]!.vols = [1, 2];
    addCollectionVolume(m, ID, 2);
    expect(m.pages).toBe(PAGES_PER_DUPLICATE * 2);
    expect(artBreakProgress(m, ID)).toBeNull();
  });

  it('test_five_breaks_cost_listed_duplicates_then_stop', () => {
    const m = full();
    expect(breakArt(m, ID)).toBe(false);
    for (const cost of ART_BREAK_COSTS) {
      for (let i = 0; i < cost; i++) addCollectionVolume(m, ID, 1);
      expect(breakArt(m, ID)).toBe(true);
    }
    expect(artBreaks(m, ID)).toBe(5);
    expect(artBreakProgress(m, ID)).toBeNull();
    addCollectionVolume(m, ID, 1);
    expect(m.pages).toBe(PAGES_PER_DUPLICATE);
    expect(ancestryMetaSchema.parse(JSON.parse(JSON.stringify(m))).manuals![ID]).toMatchObject({ breaks: 5 });
  });

  it('test_breaks_mirror_to_character_raise_power_and_halve_in_pvp', () => {
    const m = full(), s = life();
    m.manuals![ID]!.breaks = 5;
    settleLifeIntoAccount(m, s);
    expect(s.character.artBreaks).toEqual({ [ID]: 5 });
    expect(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))).character.artBreaks).toEqual({ [ID]: 5 });
    const up = artGradePower(ID, false, s.character.artBreaks), base = artGradePower(ID);
    expect(up / base).toBeCloseTo(1 + ART_BREAK_BONUS * 5);
    expect(artGradePower(ID, true, s.character.artBreaks) - 1).toBeCloseTo((up - 1) / 2);
  });
});

describe('內力上限', () => {
  it('test_base_qi_stops_at_realm_cap_and_old_saves_are_lowered_once', () => {
    const s = life(), c = s.character, room = baseQiCap(c) - Number(c.flags.baseMaxQi), money = c.money;
    expect(raiseBaseMaxQi(c, room + 9)).toEqual({ gained: room, silver: 9 });
    expect(c.money).toBe(money + 9);
    c.cultivation.tier = 14; c.flags.baseMaxQi = 10873;
    expect(migrateLifeState(s).character.flags.baseMaxQi).toBe(2500);
    const again = migrateLifeState(structuredClone(s));
    expect(again.character.maxQi).toBe(s.character.maxQi);
    expect(s.character.qi).toBeLessThanOrEqual(s.character.maxQi);
  });
});

describe('世界首領後期加血同兩段新獎勵', () => {
  it('test_low_realm_boss_is_unchanged_and_late_realm_boss_grows_faster', () => {
    const s = life(), hp = (t: number) => { s.character.cultivation.tier = t; return worldBossFoe(s, 1).maxHp; };
    expect(hp(14) / hp(9)).toBeGreaterThan(2.4);
    expect(hp(10)).toBeGreaterThan(hp(9));
  });

  it('test_every_rank_tier_exists_and_top_tiers_pay_iron_and_plans', () => {
    for (const r of WORLD_BOSS_RANK_TIERS) expect(WORLD_BOSS_TIERS[r.tier]).toBeDefined();
    const shares = WORLD_BOSS_RANK_TIERS.map((r) => r.topShare);
    expect([...shares].sort((a, b) => a - b)).toEqual(shares);
    expect(worldBossTierIndex(0.9)).toBe(WORLD_BOSS_TIERS.length - 1);
    const s = life(), now = Date.UTC(2027, 0, 1), week = worldBossWeek(now).index;
    s.character.flags.world_boss = JSON.stringify({ week: week - 1, best: 0.5, day: '', tries: 1 });
    const claim = claimWorldBossReward(s, now)!, top = WORLD_BOSS_TIERS.at(-1)!;
    expect(claim.lines[0]).toContain('天工圖譜');
    expect(s.character.quenchIron).toBe(top.iron);
    expect(s.court!.plans).toBe(top.plans);
    expect(s.character.forgeTables).toMatchObject({ divine: 1, mythic: 1 });
    expect(claimWorldBossReward(s, now)).toBeNull();
  });

  it('test_rank_tiers_put_first_place_on_top', () => {
    const order = Array.from({ length: 200 }, (_, i) => `u${i}`);
    const tiers = worldBossRankTiers(order as never);
    expect(tiers.u0).toBe(6);
    expect(tiers.u199).toBe(0);
  });
});
