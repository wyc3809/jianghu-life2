import { expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { forgeItem } from '../core/life/forge';
import { gearPvpCut, gearTotals, recomputeCapBonuses } from '../core/life/equipment';
import { buildPlayerFighter } from '../core/life/combat';
import { buildContestantFighter } from '../core/life/duelSim';
import { snapshotContestantFromLife } from '../core/life/huashan';
import { setDuelGear } from '../core/life/loadoutPresets';
import { sparHeroBreakdown } from '../core/life/sparDuel';
import { getGearDef, type GearRarity, type GearSlot } from '../data/equipment/catalog';
import { FORGE_RARITIES } from '../data/redesign/forgeParams';
import { gearAttackPower } from '../data/redesign/gearPower';

const SLOTS: GearSlot[] = ['weapon', 'armor', 'cloak', 'accessory', 'head', 'feet'];
/** 第 30 日一般玩家，全身同一級台打造 */
function geared(rarity: GearRarity, seed = 7) {
  const s = createNewLife({ seed, skipCoach: true }), c = s.character;
  Object.assign(c, { martial: 798, maxHealth: 2400, money: 1e9 });
  c.cultivation.tier = 12;
  c.flags.baseMaxHp = 2400;
  c.forgeTables = { [rarity]: SLOTS.length };
  for (const slot of SLOTS) c.equipment[slot] = forgeItem(s, { tableRarity: rarity, slot, weaponKind: 'sword', heat: 'gentle' }).item!.id;
  recomputeCapBonuses(c);
  return s;
}
function power(rarity: GearRarity): number {
  let sum = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const t = sparHeroBreakdown(geared(rarity, seed)).stats;
    sum += Math.sqrt(t.atk * (1 + t.critRate * (t.critMul! - 1)) * (1 + t.comboChance! * 0.5) * t.maxHp / (1 - t.guard) / (1 - t.evasion!));
  }
  return sum / 30;
}

it('test_gear_gap_每級鍛造台逐級拉開_神品約凡品六倍', () => {
  const p = FORGE_RARITIES.map(power), step = p.slice(1).map((x, i) => x / p[i]!);
  expect(p[5]! / p[0]!).toBeGreaterThan(5);
  expect(p[5]! / p[0]!).toBeLessThan(8);
  expect(Math.min(...step)).toBeGreaterThan(1.1);
  expect(Math.min(...step.slice(2))).toBeGreaterThan(1.4);
});

it('test_gear_power_舊打造品讀檔補到新數值_只補一次', () => {
  const s = geared('divine'), c = s.character, id = c.equipment.weapon!, now = getGearDef(id)!.attack!;
  const old = structuredClone(s);
  for (const g of old.character.forgedGear as unknown as { attack?: number; powered?: boolean }[]) { delete g.powered; if (g.attack) g.attack = 50; }
  const once = migrateLifeState(old);
  expect(getGearDef(id)!.attack).toBe(50 * gearAttackPower(getGearDef(id)!.rarity));
  const twice = migrateLifeState(structuredClone(once));
  expect(twice.character.forgedGear).toEqual(once.character.forgedGear);
  expect(now).toBeGreaterThan(300);
});

it('test_gear_pvp_玩家之間放大部分減半_舊快照用原數', () => {
  const s = geared('divine'), c = s.character, full = buildPlayerFighter(s), pvp = buildPlayerFighter(s, true), cut = gearPvpCut(c);
  expect(pvp.attack).toBeLessThan(full.attack);
  expect(pvp.maxHp).toBe(full.maxHp - cut.hp);
  expect(cut.attack).toBeCloseTo(gearTotals(c).attack * 7 / 8 / 2, -1);
  for (const slot of SLOTS) setDuelGear(c, c.equipment[slot]!);
  const snap = snapshotContestantFromLife(s), legacy = { ...snap, gearPower: undefined };
  expect(buildContestantFighter(snap).maxHp).toBe(pvp.maxHp);
  expect(buildContestantFighter(legacy).attack).toBeLessThan(buildContestantFighter(snap).attack);
});
