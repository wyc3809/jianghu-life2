import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { baseHpCap, raiseBaseMaxHp } from '../core/life/equipment';
import { changeAttribute } from '../core/life/attributeGrowth';
import { volumeSetMult, VOLUME_POWER_MULT } from '../data/skills/volumes';
import { emptyAncestry } from '../core/life/ancestry';
import { pull, setWish, selectSchoolGachaPool } from '../core/life/gacha';
import { schoolGachaPools } from '../core/life/schoolGachaPools';
import { studyWithPages } from '../core/life/pagePractice';
import { canMergeForgeTables, mergeForgeTables, forgeItem } from '../core/life/forge';
import { FORGE_SLOT_PLAN } from '../data/redesign/forgeParams';
import { EVASION_CAP, PAGES_TO_PROFICIENCY } from '../data/redesign/growthCaps';
import { sparHeroStats, SparDuel } from '../core/life/sparDuel';
import { resolveStrike } from '../core/life/combatCore';
import { buildPlayerFighter } from '../core/life/combat';
import { BASIC_STRIKE } from '../data/skills/catalog';
import { createRng } from '../core/random';
import type { GearDef } from '../data/equipment/catalog';

const life = () => createNewLife({ seed: 7, skipCoach: true });

describe('成長收束（2026-12-27 八項平衡定案）', () => {
  it('test_base_hp_stops_at_realm_cap_and_overflow_becomes_silver', () => {
    const s = life(), c = s.character, money = c.money;
    const room = baseHpCap(c) - Number(c.flags.baseMaxHp);
    const r = raiseBaseMaxHp(c, room + 25);
    expect(r).toEqual({ gained: room, silver: 25 });
    expect(c.flags.baseMaxHp).toBe(baseHpCap(c));
    expect(c.money).toBe(money + 25);
    c.cultivation.tier = 1;
    expect(raiseBaseMaxHp(c, 25)).toEqual({ gained: 25, silver: 0 });
  });

  it('test_old_save_over_cap_is_lowered_once_and_migration_is_stable', () => {
    const s = life(); s.character.flags.baseMaxHp = 27000; s.character.cultivation.tier = 5;
    const once = migrateLifeState(s), hp = once.character.maxHealth;
    expect(once.character.flags.baseMaxHp).toBe(baseHpCap(once.character));
    expect(once.character.health).toBeLessThanOrEqual(hp);
    expect(migrateLifeState(structuredClone(once)).character.maxHealth).toBe(hp);
  });

  it('test_attributes_slow_down_after_sixty_and_eighty_and_keep_fractions', () => {
    const c = life().character;
    c.attributes.wuXing = 58;
    expect(changeAttribute(c, 'wuXing', 2)).toBe(2);
    expect(changeAttribute(c, 'wuXing', 1)).toBe(0);
    expect(changeAttribute(c, 'wuXing', 1)).toBe(1);
    c.attributes.wuXing = 80;
    expect(changeAttribute(c, 'wuXing', 3)).toBe(0);
    expect(changeAttribute(c, 'wuXing', 1)).toBe(1);
    expect(changeAttribute(c, 'wuXing', -5)).toBe(-5);
    changeAttribute(c, 'wuXing', 1000);
    expect(c.attributes.wuXing).toBe(100);
  });

  it('test_volume_set_total_depends_only_on_count_and_spans_two_and_half_times', () => {
    const total = (vols: number[]) => volumeSetMult(vols) * vols.reduce((n, v) => n + VOLUME_POWER_MULT[v - 1]!, 0);
    const full = total([1, 2, 3, 4, 5, 6, 7]);
    expect(volumeSetMult([1, 2, 3, 4, 5, 6, 7])).toBeCloseTo(1);
    expect(full / total([1])).toBeCloseTo(2.5);
    expect(total([7])).toBeCloseTo(total([2]));
    expect(total([1, 2])).toBeGreaterThan(total([7]));
  });

  it('test_wish_hits_never_repeat_until_all_seven_volumes_are_owned', () => {
    const meta = emptyAncestry(); meta.jade = { free: 60 * 400, paidTest: 0 };
    const pool = schoolGachaPools('zhenben', 'xueren')[0]!;
    selectSchoolGachaPool(meta, 'zhenben', pool.id);
    expect(setWish(meta, 'zhenben', 'pr_blood_lotus')).toBe(true);
    const wishes = pull(meta, 'zhenben', 400)!.filter((r) => r.kind === 'art' && r.isWish);
    expect(wishes.length).toBeGreaterThanOrEqual(7);
    expect(new Set(wishes.slice(0, 7).map((r) => r.vol)).size).toBe(7);
  });

  it('test_pages_study_advances_learned_art_and_never_charges_when_blocked', () => {
    const s = life(), meta = emptyAncestry(), id = 'art_river_fist';
    meta.pages = PAGES_TO_PROFICIENCY.pages * 60;
    expect(studyWithPages(meta, s, 'pr_blood_lotus')).toBeNull();
    let n = 0;
    while (studyWithPages(meta, s, id)) n++;
    expect(s.character.skillRanks[id]).toBe(3);
    expect(meta.pages).toBe(PAGES_TO_PROFICIENCY.pages * (60 - n));
  });

  it('test_three_tables_merge_into_next_rarity_but_never_into_divine', () => {
    const s = life(); s.character.forgeTables = { common: 4, mythic: 9 };
    expect(mergeForgeTables(s, 'common')).toBe('fine');
    expect(s.character.forgeTables).toMatchObject({ common: 1, fine: 1 });
    expect(mergeForgeTables(s, 'common')).toBeNull();
    expect(canMergeForgeTables(s, 'mythic')).toBe(false);
  });

  it('test_evasion_only_rolls_on_cloak_and_feet_and_is_capped', () => {
    const slots = Object.entries(FORGE_SLOT_PLAN).filter(([, p]) => p.main === 'evasion' || p.affixes.includes('evasion')).map(([k]) => k);
    expect(slots.sort()).toEqual(['cloak', 'feet']);
    const s = life(); s.character.attributes.danShi = 100;
    s.character.forgedGear = [{ id: 'forged:t-1', name: '試', slot: 'cloak', rarity: 'divine', combat: { evasion: 0.9 }, description: '' }] as never;
    s.character.gear.push('forged:t-1'); s.character.equipment.cloak = 'forged:t-1';
    migrateLifeState(s);
    expect(sparHeroStats(s).evasion).toBe(EVASION_CAP);
    expect(buildPlayerFighter(s).evasion).toBe(EVASION_CAP);
  });

  it('test_cloak_revive_converts_to_counter_and_new_cloaks_roll_counter', () => {
    const s = life(); s.character.money = 1e9;
    s.character.forgedGear = [{ id: 'forged:t-2', name: '舊披風', slot: 'cloak', rarity: 'divine', special: { kind: 'revive', name: '百煉護心', description: '', power: 0.3 }, description: '' }] as never;
    migrateLifeState(s);
    expect((s.character.forgedGear as unknown as GearDef[])[0]!.special).toMatchObject({ kind: 'dodge_counter', power: 1.3 });
    s.character.forgeTables = { divine: 1 };
    expect(forgeItem(s, { tableRarity: 'divine', slot: 'cloak', heat: 'gentle' }).item!.special!.kind).toBe('dodge_counter');
  });

  it('test_cloak_counter_hits_back_once_per_enemy_action_in_both_battle_modes', () => {
    const s = life(), me = buildPlayerFighter(s), foe = buildPlayerFighter(s);
    me.gearSpecials = [{ kind: 'dodge_counter', name: '回風反擊', description: '', power: 1 }]; me.phantomLeft = 5;
    const hp = foe.hp;
    resolveStrike(foe, me, { ...BASIC_STRIKE, multiHit: 3 }, createRng(1));
    const lost = hp - foe.hp;
    expect(lost).toBeGreaterThan(0);
    expect(lost).toBeLessThan(me.attack);
    const duel = new SparDuel({ ...sparHeroStats(s), gearCounter: 1, arts: { phantom: 1 } }, 1, () => 0.5);
    const before = duel.foeHp, r = duel.foeStrike();
    expect(r.counter).toBeGreaterThan(0);
    expect(duel.foeHp).toBeLessThan(before);
  });
});
