import { loadoutArtValue } from '../core/life/artRating';
import { ART_ROSTER } from '../data/redesign/artRoster';
import { getSkillDef } from '../data/skills/catalog';
import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { SPAR_CAMPAIGN_END, SparDuel, sparHeroStats, sparStageFoes } from '../core/life/sparDuel';
import { SPAR_GATE_LAST, gateTriesLeft, isSparGate, startGateTry } from '../core/life/sparGate';
import { gateNeeds, gateTip } from '../core/life/sparGateAdvice';
import { artGradePower } from '../core/life/artGradePower';
import { sparRoundMoves } from '../core/life/sparRounds';
import { martialTurnPlan } from '../core/life/martialTurn';
import { forgeItem, pendingReforge, reforgeCost, reforgeGear, resolveReforge } from '../core/life/forge';
import { SPAR_GATE_ADVICE, SPAR_GATE_DAILY_TRIES, SPAR_GATE_HP, SPAR_GATE_TARGET_DAYS } from '../data/redesign/gateParams';
import { getGearDef } from '../data/equipment/catalog';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';

const NOW = Date.UTC(2027, 0, 1, 4), life = () => createNewLife({ seed: 9, skipCoach: true });

describe('關卡首領、品階威力、裝備重鍊', () => {
  it('test_gates_are_every_twenty_stages_with_full_tables', () => {
    expect(SPAR_GATE_LAST).toBe(SPAR_CAMPAIGN_END);
    const gates = Array.from({ length: 300 }, (_, i) => i + 1).filter(isSparGate);
    expect(gates).toHaveLength(13);
    for (const table of [SPAR_GATE_HP, SPAR_GATE_TARGET_DAYS, SPAR_GATE_ADVICE]) expect(table).toHaveLength(13);
  });

  it('test_gate_boss_is_always_tougher_than_the_boss_before_it_and_hp_never_drops_between_gates', () => {
    let last = 0;
    for (let s = 20; s <= 260; s += 20) {
      const boss = sparStageFoes(s).at(-1)!, before = sparStageFoes(s - 1).at(-1)!;
      expect(boss.maxHp).toBeGreaterThan(before.maxHp * 1.4);
      expect(boss.atk).toBeGreaterThan(before.atk);
      expect(boss.maxHp).toBeGreaterThan(last);
      last = boss.maxHp;
    }
  });

  it('test_gate_tries_are_limited_per_day_and_normal_bosses_are_free', () => {
    const s = life();
    for (let i = 0; i < 50; i++) expect(startGateTry(s, 41, NOW)).toBe(true);
    expect(gateTriesLeft(s, NOW)).toBe(SPAR_GATE_DAILY_TRIES);
    for (let i = 0; i < SPAR_GATE_DAILY_TRIES; i++) expect(startGateTry(s, 60, NOW)).toBe(true);
    const before = structuredClone(s);
    expect(startGateTry(s, 60, NOW)).toBe(false);
    expect(s).toEqual(before);
    expect(gateTriesLeft(s, NOW + 86400000)).toBe(SPAR_GATE_DAILY_TRIES);
  });

  it('test_reloading_mid_gate_fight_does_not_keep_boss_damage', () => {
    const s = life(), gate = new SparDuel(sparHeroStats(s), 20), normal = new SparDuel(sparHeroStats(s), 41);
    const g = sparStageFoes(20), n = sparStageFoes(41);
    expect(gate.restoreProgress({ stage: 20, idx: g.length - 1, foeHp: 5 })).toBe(true);
    expect(gate.foeHp).toBe(g.at(-1)!.maxHp);
    expect(normal.restoreProgress({ stage: 41, idx: n.length - 1, foeHp: 5 })).toBe(true);
    expect(normal.foeHp).toBe(5);
  });

  it('test_gate_advice_names_what_is_missing_and_clears_when_met', () => {
    const s = life(), needs = gateNeeds(s, 200);
    expect(needs.map((n) => n.label)).toEqual(['境界', '武學', '裝備']);
    expect(needs.every((n) => !n.ok)).toBe(true);
    expect(gateTip(needs).kind).not.toBe('retry');
    expect(gateTip(needs.map((n) => ({ ...n, ok: true }))).kind).toBe('retry');
    expect(gateNeeds(s, 41)).toEqual([]);
  });

  it('test_same_grade_arts_rate_differently_and_grades_step_up', () => {
    const s = life(), c = s.character;
    const rate = (id: string) => { c.skills = [id]; c.skillRanks = { [id]: 0 }; c.volumes = { [id]: [1, 2, 3, 4, 5, 6, 7] }; c.equippedArts = [id, null, null, null, null]; return loadoutArtValue(c); };
    const of = (g: string) => Object.entries(ART_ROSTER).filter(([id, e]) => e.grade === g && getSkillDef(id)!.kind === 'external').map(([id]) => rate(id));
    for (const g of ['silver', 'gold', 'jade', 'diamond']) expect(new Set(of(g)).size, g).toBe(of(g).length);
    const avg = (g: string) => of(g).reduce((a, b) => a + b, 0) / of(g).length;
    expect(avg('silver')).toBeLessThan(avg('gold')); expect(avg('gold')).toBeLessThan(avg('jade')); expect(avg('jade')).toBeLessThan(avg('diamond'));
  });

  it('test_higher_grade_arts_hit_harder_and_pvp_halves_the_gap', () => {
    const order = ['art_river_fist', 'td_wind_slash', 'pr_blood_lotus'].map((id) => artGradePower(id));
    expect(order[0]).toBeLessThanOrEqual(order[1]!);
    expect(order[1]).toBeLessThan(order[2]!);
    expect(artGradePower('pr_blood_lotus', true) - 1).toBeCloseTo((artGradePower('pr_blood_lotus') - 1) / 2);
    const s = life(), c = s.character;
    const power = (id: string) => { c.skills = [id]; c.skillRanks = { [id]: 0 }; c.volumes = { [id]: [1, 2, 3, 4, 5, 6, 7] }; c.equippedArts = [id, null, null, null, null]; return sparRoundMoves(c, 0).reduce((n, m) => n + m.power, 0); };
    expect(power('pr_star_fall') * 4 / power('art_rain_sword') / 5).toBeGreaterThan(1.9);
    expect(martialTurnPlan(c, 999, 1, 999).kind).toBe('art');
  });

  it('test_reforge_charges_silver_waits_for_choice_and_survives_save', () => {
    const s = life(), c = s.character; c.money = 1e9; c.forgeTables = { epic: 1 };
    const id = forgeItem(s, { tableRarity: 'epic', slot: 'armor', heat: 'gentle' }).item!.id;
    const old = structuredClone(getGearDef(id)!), cost = reforgeCost(s, id), money = c.money;
    const next = reforgeGear(s, id)!;
    expect(c.money).toBe(money - cost);
    expect(next).toMatchObject({ id, name: old.name, rarity: old.rarity, slot: 'armor' });
    expect(next.special?.kind).toBe('revive');
    expect(getGearDef(id)!.defense).toBe(old.defense);
    expect(reforgeGear(s, id)).toBeNull();
    const saved = migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))) as typeof s);
    expect(pendingReforge(saved)).toMatchObject({ id });
    expect(resolveReforge(s, false)).toBe(true);
    expect(getGearDef(id)!.defense).toBe(old.defense);
    expect(reforgeCost(s, id)).toBeGreaterThan(cost);
    const second = structuredClone(reforgeGear(s, id)!);
    resolveReforge(s, true);
    expect(getGearDef(id)!.defense).toBe(second.defense);
    expect(pendingReforge(s)).toBeNull();
  });

  it('test_reforge_refuses_without_enough_silver', () => {
    const s = life(), c = s.character; c.money = 1e6; c.forgeTables = { common: 1 };
    const id = forgeItem(s, { tableRarity: 'common', slot: 'head', heat: 'gentle' }).item!.id;
    c.money = reforgeCost(s, id) - 1;
    const before = structuredClone(s);
    expect(reforgeGear(s, id)).toBeNull();
    expect(s).toEqual(before);
  });
});
