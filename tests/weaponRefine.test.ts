import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { initRng } from '../core/random';
import { equipGear, gearTotals } from '../core/life/equipment';
import {
  awardSparBossIron, backfillSparIron, dismantleBlockReason, dismantleWeapon, quenchIron, refineBlockReason,
  refineCost, refineWeapon, sparBossIron,
} from '../core/life/weaponRefine';
import { refinedAttack, refineStars, signatureActive, weaponCombat } from '../core/life/weaponStats';
import { SparDuel, sparHeroStats, sparRand } from '../core/life/sparDuel';
import { getGearDef } from '../data/equipment/catalog';
import { REFINE_ATTACK_PER_STAR, REFINE_DROP_FROM, REFINE_MAX_STARS, WEAPON_KIND_TUNE } from '../data/redesign/weaponParams';
import type { LifeGameState } from '../interfaces/lifeEngine';

function fresh(seed: number): LifeGameState {
  initRng(seed);
  const s = createNewLife({ seed, skipCoach: true } as never);
  s.pending = null;
  s.character.money = 10_000_000;
  s.character.quenchIron = 1000;
  return s;
}

describe('兵器淬鍊', () => {
  it('test_refine_cost_grows_and_caps_by_rarity', () => {
    const def = getGearDef('divine-xuan-sword')!;
    const a = refineCost(def, 0)!, b = refineCost(def, 5)!;
    expect(b.silver).toBeGreaterThan(a.silver);
    expect(b.iron).toBeGreaterThan(a.iron);
    expect(refineCost(def, REFINE_MAX_STARS.divine)).toBeNull();
    expect(refineCost(getGearDef('old-sword')!, REFINE_MAX_STARS.common)).toBeNull();
    expect(refineCost(getGearDef('plain-robe')!, 0)).toBeNull();
  });

  it('test_refine_first_three_stars_always_succeed_and_raise_attack', () => {
    const s = fresh(11);
    const before = gearTotals(s.character).attack;
    for (let i = 0; i < 3; i++) expect(refineWeapon(s, 'old-sword')).toMatchObject({ ok: true, success: true });
    expect(refineStars(s.character, getGearDef('old-sword'))).toBe(3);
    const base = getGearDef('old-sword')!.attack!;
    expect(refinedAttack(s.character, getGearDef('old-sword'))).toBe(Math.round(base * (1 + 3 * REFINE_ATTACK_PER_STAR)));
    expect(gearTotals(s.character).attack).toBeGreaterThanOrEqual(before);
    expect(refineWeapon(s, 'old-sword')).toEqual({ ok: false, reason: 'max' });
  });

  it('test_refine_spends_silver_and_iron_and_blocks_when_short', () => {
    const s = fresh(12);
    const cost = refineCost(getGearDef('old-sword')!, 0)!;
    const money = s.character.money, iron = quenchIron(s);
    refineWeapon(s, 'old-sword');
    expect(s.character.money).toBe(money - cost.silver);
    expect(quenchIron(s)).toBe(iron - cost.iron);
    s.character.quenchIron = 0;
    expect(refineBlockReason(s, 'old-sword')).toBe('iron');
    s.character.quenchIron = 100; s.character.money = 0;
    expect(refineBlockReason(s, 'old-sword')).toBe('silver');
  });

  it('test_refine_high_star_failure_drops_one_star_below_never', () => {
    const s = fresh(13);
    s.character.gear.push('divine-xuan-sword');
    let drops = 0, lowFails = 0;
    for (let i = 0; i < 400; i++) {
      const r = refineWeapon(s, 'divine-xuan-sword');
      if (!r.ok) { s.character.weaponRefine = { 'divine-xuan-sword': 0 }; continue; }
      if (!r.success && r.before! >= REFINE_DROP_FROM) { expect(r.after).toBe(r.before! - 1); drops++; }
      if (!r.success && r.before! < REFINE_DROP_FROM) { expect(r.after).toBe(r.before); lowFails++; }
    }
    expect(drops).toBeGreaterThan(0);
    expect(lowFails).toBeGreaterThan(0);
  });

  it('test_refine_is_deterministic_per_seed', () => {
    const run = () => { const s = fresh(21); s.character.gear.push('divine-xuan-sword'); return Array.from({ length: 12 }, () => refineWeapon(s, 'divine-xuan-sword').after); };
    expect(run()).toEqual(run());
  });
});

describe('淬鐵與拆解', () => {
  it('test_spar_boss_iron_once_per_boss_stage', () => {
    const s = fresh(31);
    s.character.quenchIron = 0;
    expect(sparBossIron(9)).toBe(0);
    expect(awardSparBossIron(s, 10)).toBe(sparBossIron(10));
    expect(awardSparBossIron(s, 10)).toBe(0);
    expect(awardSparBossIron(s, 40)).toBe(sparBossIron(40));
    expect(quenchIron(s)).toBe(sparBossIron(10) + sparBossIron(40));
  });

  it('test_backfill_grants_past_bosses_once_and_migration_runs_it', () => {
    const s = fresh(32);
    s.character.quenchIron = 0;
    s.character.flags.spar_stage = 169;
    delete s.character.flags.spar_iron_stage;
    const migrated = migrateLifeState(s);
    let expected = 0; for (let st = 10; st <= 160; st += 10) expected += sparBossIron(st);
    expect(quenchIron(migrated)).toBe(expected);
    expect(backfillSparIron(migrated)).toBe(0);
    expect(awardSparBossIron(migrated, 160)).toBe(0);
    expect(awardSparBossIron(migrated, 170)).toBe(sparBossIron(170));
  });

  it('test_dismantle_gives_iron_and_refunds_half_spent', () => {
    const s = fresh(33);
    s.character.gear.push('iron-blade');
    refineWeapon(s, 'iron-blade'); refineWeapon(s, 'iron-blade');
    const iron = quenchIron(s);
    const r = dismantleWeapon(s, 'iron-blade');
    expect(r.ok).toBe(true);
    expect(r.iron).toBeGreaterThan(0);
    expect(quenchIron(s)).toBe(iron + r.iron);
    expect(s.character.gear).not.toContain('iron-blade');
    expect(s.character.weaponRefine?.['iron-blade']).toBeUndefined();
  });

  it('test_dismantle_blocks_equipped_and_non_weapons', () => {
    const s = fresh(34);
    expect(dismantleBlockReason(s, s.character.equipment.weapon!)).toMatch(/equipped|last/);
    expect(dismantleBlockReason(s, 'plain-robe')).toBe('not_weapon');
  });
});

describe('出手與宜用', () => {
  it('test_signature_needs_matching_external_art', () => {
    const s = fresh(41);
    s.character.gear.push('iron-blade');
    equipGear(s, 'iron-blade');
    const def = getGearDef('iron-blade');
    const active = signatureActive(s.character, def);
    expect(weaponCombat(s.character).critRate > 0).toBe(active);
    expect(weaponCombat(s.character).combo).toBe(WEAPON_KIND_TUNE.blade.combo);
  });

  it('test_spar_hero_carries_weapon_part_and_combo_hits_are_reported', () => {
    const s = fresh(42);
    const hero = sparHeroStats(s);
    expect(hero.weaponAtk).toBeGreaterThan(0);
    expect(hero.weaponAtk!).toBeLessThanOrEqual(hero.atk);
    const duel = new SparDuel({ ...hero, comboChance: 1, maxHp: 1e9 }, 1, sparRand(7, 1));
    expect(duel.heroStrike(1).combo).toBe(true);
    const plain = new SparDuel({ ...hero, comboChance: 0, maxHp: 1e9 }, 1, sparRand(7, 1));
    expect(plain.heroStrike(1).combo).toBeUndefined();
  });

  it('test_weapon_spread_keeps_damage_within_range', () => {
    const s = fresh(43);
    const hero = { ...sparHeroStats(s), critRate: 0, comboChance: 0, arts: undefined };
    const w = hero.weaponSpread ?? 0;
    for (let seed = 1; seed < 40; seed++) {
      const duel = new SparDuel({ ...hero, maxHp: 1e9 }, 1, sparRand(seed, 1));
      const dmg = duel.heroStrike(1).dmg;
      const lo = (hero.atk - hero.weaponAtk! * w) * 0.9, hi = (hero.atk + hero.weaponAtk! * w) * 1.1;
      expect(dmg).toBeGreaterThanOrEqual(Math.floor(lo) - 1);
      expect(dmg).toBeLessThanOrEqual(Math.ceil(hi) + 1);
    }
  });
});
